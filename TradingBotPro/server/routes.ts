import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { tradingEngine } from "./services/trading-engine";
import { marketDataService } from "./services/market-data";
import { websocketService } from "./services/websocket";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Initialize WebSocket service
  websocketService.initialize(httpServer);

  // Auth middleware (simplified for demo)
  const getCurrentUser = async (req: any) => {
    // In production, validate JWT token or session
    const userId = req.headers['x-user-id'] || 'demo-user';
    let user = await storage.getUserByUsername('demo');
    
    if (!user) {
      try {
        user = await storage.createUser({
          username: 'demo',
          password: 'password',
          email: 'demo@example.com',
          preferredLanguage: 'en',
        });
      } catch (error: any) {
        if (error.code === '23505') {
          // User already exists, fetch it
          user = await storage.getUserByUsername('demo');
        } else {
          throw error;
        }
      }
    }
    
    return user!;
  };

  // Market data endpoints
  app.get("/api/market-data", async (req, res) => {
    try {
      const prices = marketDataService.getAllPrices();
      res.json(prices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  app.get("/api/market-data/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const price = marketDataService.getPrice(symbol);
      
      if (!price) {
        return res.status(404).json({ error: "Symbol not found" });
      }
      
      res.json(price);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch price data" });
    }
  });

  // Portfolio endpoints
  app.get("/api/portfolio", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const metrics = await storage.getUserPortfolioMetrics(user.id);
      const positions = await storage.getUserPositions(user.id, true);
      
      if (!metrics) {
        // Initialize portfolio metrics
        const initialMetrics = await storage.updatePortfolioMetrics(user.id, {
          userId: user.id,
          totalBalance: "100000",
          totalPnl: "0",
          winRate: "0",
          sharpeRatio: "0",
          maxDrawdown: "0",
          profitFactor: "0",
          totalTrades: 0,
        });
        
        return res.json({
          metrics: initialMetrics,
          positions: [],
        });
      }
      
      res.json({
        metrics,
        positions,
      });
    } catch (error) {
      console.error("Portfolio fetch error:", error);
      res.status(500).json({ error: "Failed to fetch portfolio data" });
    }
  });

  // Positions endpoints
  app.get("/api/positions", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const isOpen = req.query.open === 'true' ? true : req.query.open === 'false' ? false : undefined;
      const positions = await storage.getUserPositions(user.id, isOpen);
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch positions" });
    }
  });

  app.post("/api/positions/:id/close", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const { id } = req.params;
      
      const result = await tradingEngine.closePosition(user.id, id);
      
      if (result.success) {
        res.json(result.position);
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to close position" });
    }
  });

  // Trading endpoints
  const orderSchema = z.object({
    exchangeId: z.string(),
    symbol: z.string(),
    type: z.enum(["market", "limit", "stop"]),
    side: z.enum(["buy", "sell"]),
    amount: z.string(),
    price: z.string().optional(),
    stopLoss: z.string().optional(),
    takeProfit: z.string().optional(),
    isPaperTrade: z.boolean().default(true),
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const orderData = orderSchema.parse(req.body);
      
      const result = await tradingEngine.placeOrder({
        userId: user.id,
        ...orderData,
      });
      
      if (result.success) {
        res.json({
          success: true,
          position: result.position,
          trade: result.trade,
        });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid order data", details: error.errors });
      } else {
        console.error("Order placement error:", error);
        res.status(500).json({ error: "Failed to place order" });
      }
    }
  });

  // Trading strategies endpoints
  app.get("/api/strategies", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const strategies = await storage.getUserStrategies(user.id);
      res.json(strategies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch strategies" });
    }
  });

  app.post("/api/strategies", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const { name, config } = req.body;
      
      // Deactivate all other strategies
      const existingStrategies = await storage.getUserStrategies(user.id);
      for (const strategy of existingStrategies) {
        await storage.updateStrategy(strategy.id, { isActive: false });
      }
      
      const strategy = await storage.createStrategy({
        userId: user.id,
        name,
        config,
        isActive: true,
      });
      
      res.json(strategy);
    } catch (error) {
      res.status(500).json({ error: "Failed to create strategy" });
    }
  });

  // Alerts endpoints
  app.get("/api/alerts", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const unreadOnly = req.query.unread === 'true';
      const alerts = await storage.getUserAlerts(user.id, unreadOnly);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.patch("/api/alerts/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      const alert = await storage.markAlertRead(id);
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to mark alert as read" });
    }
  });

  // Exchanges endpoints
  app.get("/api/exchanges", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const exchanges = await storage.getUserExchanges(user.id);
      res.json(exchanges);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exchanges" });
    }
  });

  app.post("/api/exchanges", async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      const { name, apiKey, apiSecret, isPaperTrading } = req.body;
      
      const exchange = await storage.createExchange({
        userId: user.id,
        name,
        apiKey,
        apiSecret,
        isPaperTrading: isPaperTrading || true,
        isActive: true,
      });
      
      res.json(exchange);
    } catch (error) {
      res.status(500).json({ error: "Failed to create exchange connection" });
    }
  });

  return httpServer;
}
