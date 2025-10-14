import { websocketService } from "./websocket";

interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
}

class MarketDataService {
  private symbols = [
    "BTC/USDT", "ETH/USDT", "BNB/USDT", "ADA/USDT", "XRP/USDT",
    "EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD"
  ];

  private currentPrices: Map<string, MarketData> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializePrices();
    this.startPriceUpdates();
  }

  private initializePrices() {
    const basePrices: { [key: string]: number } = {
      "BTC/USDT": 43287.50,
      "ETH/USDT": 2645.30,
      "BNB/USDT": 315.80,
      "ADA/USDT": 0.42,
      "XRP/USDT": 0.58,
      "EUR/USD": 1.0875,
      "GBP/USD": 1.2650,
      "USD/JPY": 148.50,
      "AUD/USD": 0.6740,
      "USD/CAD": 1.3520,
    };

    for (const symbol of this.symbols) {
      const basePrice = basePrices[symbol] || 1.0;
      this.currentPrices.set(symbol, {
        symbol,
        price: basePrice,
        change: 0,
        changePercent: 0,
        volume: Math.random() * 1000000,
        timestamp: Date.now(),
      });
    }
  }

  private startPriceUpdates() {
    this.updateInterval = setInterval(() => {
      this.updatePrices();
    }, 2000); // Update every 2 seconds
  }

  private updatePrices() {
    const updates: MarketData[] = [];

    for (const [symbol, currentData] of Array.from(this.currentPrices.entries())) {
      // Simulate price movement (±2% max change)
      const changePercent = (Math.random() - 0.5) * 4; // -2% to +2%
      const change = currentData.price * (changePercent / 100);
      const newPrice = Math.max(0.01, currentData.price + change);

      const updatedData: MarketData = {
        symbol,
        price: Math.round(newPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        volume: Math.random() * 1000000,
        timestamp: Date.now(),
      };

      this.currentPrices.set(symbol, updatedData);
      updates.push(updatedData);
    }

    // Broadcast price updates to all connected clients
    websocketService.broadcast({
      type: "market_data",
      data: updates,
    });
  }

  public getPrice(symbol: string): MarketData | undefined {
    return this.currentPrices.get(symbol);
  }

  public getAllPrices(): MarketData[] {
    return Array.from(this.currentPrices.values());
  }

  public stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }
}

export const marketDataService = new MarketDataService();
