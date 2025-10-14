import { storage } from "../storage";
import { websocketService } from "./websocket";
import type { InsertPosition, InsertTrade, Position } from "@shared/schema";

export interface OrderRequest {
  userId: string;
  exchangeId: string;
  symbol: string;
  type: "market" | "limit" | "stop";
  side: "buy" | "sell";
  amount: string;
  price?: string;
  stopLoss?: string;
  takeProfit?: string;
  isPaperTrade: boolean;
}

export class TradingEngine {
  async placeOrder(orderRequest: OrderRequest): Promise<{ success: boolean; position?: Position; trade?: any; error?: string }> {
    try {
      const { userId, exchangeId, symbol, type, side, amount, price, stopLoss, takeProfit, isPaperTrade } = orderRequest;

      // Create trade record
      const trade = await storage.createTrade({
        userId,
        exchangeId,
        symbol,
        type,
        side,
        amount,
        price: price || "0",
        status: "filled", // For paper trading, immediately fill
        isPaperTrade,
      });

      // For buy orders, create a position
      if (side === "buy") {
        const position = await storage.createPosition({
          userId,
          exchangeId,
          symbol,
          side: "LONG",
          size: amount,
          entryPrice: price || "0",
          currentPrice: price || "0",
          stopLoss,
          takeProfit,
          isPaperTrade,
        });

        // Update portfolio metrics
        await this.updatePortfolioMetrics(userId);

        // Send real-time update
        websocketService.sendToUser(userId, {
          type: "position_opened",
          data: position,
        });

        // Create alert
        await storage.createAlert({
          userId,
          type: "trade",
          title: "Position Opened",
          message: `${side.toUpperCase()} position opened for ${symbol}`,
        });

        return { success: true, position, trade };
      }

      // For sell orders, handle existing positions
      const openPositions = await storage.getUserPositions(userId, true);
      const matchingPosition = openPositions.find(p => p.symbol === symbol && p.side === "LONG");

      if (matchingPosition) {
        // Close position
        const closedPosition = await storage.closePosition(matchingPosition.id);
        
        if (closedPosition) {
          // Calculate P&L
          const entryPrice = parseFloat(closedPosition.entryPrice);
          const exitPrice = parseFloat(price || "0");
          const size = parseFloat(closedPosition.size);
          const pnl = (exitPrice - entryPrice) * size;
          const pnlPercentage = ((exitPrice - entryPrice) / entryPrice) * 100;

          await storage.updatePosition(closedPosition.id, {
            currentPrice: price || "0",
            pnl: pnl.toString(),
            pnlPercentage: pnlPercentage.toString(),
          });

          // Update portfolio metrics
          await this.updatePortfolioMetrics(userId);

          // Send real-time update
          websocketService.sendToUser(userId, {
            type: "position_closed",
            data: { ...closedPosition, pnl: pnl.toString(), pnlPercentage: pnlPercentage.toString() },
          });

          // Create alert
          await storage.createAlert({
            userId,
            type: "trade",
            title: "Position Closed",
            message: `Position closed for ${symbol} with P&L: ${pnl > 0 ? '+' : ''}$${pnl.toFixed(2)}`,
          });
        }
      }

      return { success: true, trade };
    } catch (error) {
      console.error("Trading engine error:", error);
      return { success: false, error: "Failed to place order" };
    }
  }

  async closePosition(userId: string, positionId: string): Promise<{ success: boolean; position?: Position; error?: string }> {
    try {
      const position = await storage.closePosition(positionId);
      
      if (position) {
        await this.updatePortfolioMetrics(userId);
        
        websocketService.sendToUser(userId, {
          type: "position_closed",
          data: position,
        });

        await storage.createAlert({
          userId,
          type: "trade",
          title: "Position Closed",
          message: `Position manually closed for ${position.symbol}`,
        });

        return { success: true, position };
      }

      return { success: false, error: "Position not found" };
    } catch (error) {
      console.error("Close position error:", error);
      return { success: false, error: "Failed to close position" };
    }
  }

  private async updatePortfolioMetrics(userId: string) {
    try {
      const openPositions = await storage.getUserPositions(userId, true);
      const allTrades = await storage.getUserTrades(userId);

      // Calculate metrics
      let totalBalance = 100000; // Starting balance for paper trading
      let totalPnl = 0;
      let winningTrades = 0;
      let totalTrades = allTrades.length;

      for (const position of openPositions) {
        const pnl = parseFloat(position.pnl || "0");
        totalPnl += pnl;
        totalBalance += pnl;
        
        if (pnl > 0) winningTrades++;
      }

      const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
      const sharpeRatio = this.calculateSharpeRatio(openPositions);
      const maxDrawdown = this.calculateMaxDrawdown(openPositions);
      const profitFactor = this.calculateProfitFactor(openPositions);

      await storage.updatePortfolioMetrics(userId, {
        userId,
        totalBalance: totalBalance.toString(),
        totalPnl: totalPnl.toString(),
        winRate: winRate.toString(),
        sharpeRatio: sharpeRatio.toString(),
        maxDrawdown: maxDrawdown.toString(),
        profitFactor: profitFactor.toString(),
        totalTrades,
      });

      // Send portfolio update
      websocketService.sendToUser(userId, {
        type: "portfolio_updated",
        data: {
          totalBalance,
          totalPnl,
          winRate,
          activePositions: openPositions.length,
        },
      });
    } catch (error) {
      console.error("Portfolio metrics update error:", error);
    }
  }

  private calculateSharpeRatio(positions: Position[]): number {
    if (positions.length === 0) return 0;
    
    const returns = positions.map(p => parseFloat(p.pnlPercentage || "0"));
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    
    return stdDev === 0 ? 0 : avgReturn / stdDev;
  }

  private calculateMaxDrawdown(positions: Position[]): number {
    if (positions.length === 0) return 0;
    
    let maxDrawdown = 0;
    let peak = 0;
    let currentValue = 0;

    for (const position of positions) {
      currentValue += parseFloat(position.pnl || "0");
      if (currentValue > peak) peak = currentValue;
      const drawdown = (peak - currentValue) / peak * 100;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    }

    return maxDrawdown;
  }

  private calculateProfitFactor(positions: Position[]): number {
    let profits = 0;
    let losses = 0;

    for (const position of positions) {
      const pnl = parseFloat(position.pnl || "0");
      if (pnl > 0) profits += pnl;
      else losses += Math.abs(pnl);
    }

    return losses === 0 ? profits : profits / losses;
  }
}

export const tradingEngine = new TradingEngine();
