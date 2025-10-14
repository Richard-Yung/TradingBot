export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
}

export interface Portfolio {
  totalBalance: number;
  totalPnl: number;
  winRate: number;
  activePositions: number;
}

export interface Position {
  id: string;
  userId: string;
  exchangeId: string;
  symbol: string;
  side: "LONG" | "SHORT";
  size: string;
  entryPrice: string;
  currentPrice: string;
  pnl: string;
  pnlPercentage: string;
  stopLoss?: string;
  takeProfit?: string;
  isOpen: boolean;
  isPaperTrade: boolean;
  openedAt: string;
  closedAt?: string;
}

export interface Trade {
  id: string;
  userId: string;
  positionId?: string;
  exchangeId: string;
  symbol: string;
  type: "market" | "limit" | "stop";
  side: "buy" | "sell";
  amount: string;
  price: string;
  fee: string;
  status: "pending" | "filled" | "cancelled";
  isPaperTrade: boolean;
  executedAt?: string;
  createdAt: string;
}

export interface Alert {
  id: string;
  userId: string;
  type: "price" | "trade" | "strategy";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface TradingStrategy {
  id: string;
  userId: string;
  name: string;
  isActive: boolean;
  config: Record<string, any>;
  createdAt: string;
}

export interface Exchange {
  id: string;
  userId: string;
  name: string;
  apiKey: string;
  apiSecret: string;
  isActive: boolean;
  isPaperTrading: boolean;
  createdAt: string;
}

export interface PortfolioMetrics {
  id: string;
  userId: string;
  totalBalance: string;
  totalPnl: string;
  winRate: string;
  sharpeRatio: string;
  maxDrawdown: string;
  profitFactor: string;
  totalTrades: number;
  updatedAt: string;
}
