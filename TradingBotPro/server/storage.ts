import {
  users, exchanges, tradingStrategies, positions, trades, alerts, portfolioMetrics,
  type User, type InsertUser, type Exchange, type InsertExchange,
  type TradingStrategy, type InsertTradingStrategy, type Position, type InsertPosition,
  type Trade, type InsertTrade, type Alert, type InsertAlert,
  type PortfolioMetrics, type InsertPortfolioMetrics
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Exchanges
  getUserExchanges(userId: string): Promise<Exchange[]>;
  createExchange(exchange: InsertExchange): Promise<Exchange>;
  updateExchange(id: string, updates: Partial<Exchange>): Promise<Exchange | undefined>;

  // Trading Strategies
  getUserStrategies(userId: string): Promise<TradingStrategy[]>;
  createStrategy(strategy: InsertTradingStrategy): Promise<TradingStrategy>;
  updateStrategy(id: string, updates: Partial<TradingStrategy>): Promise<TradingStrategy | undefined>;

  // Positions
  getUserPositions(userId: string, isOpen?: boolean): Promise<Position[]>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, updates: Partial<Position>): Promise<Position | undefined>;
  closePosition(id: string): Promise<Position | undefined>;

  // Trades
  getUserTrades(userId: string): Promise<Trade[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, updates: Partial<Trade>): Promise<Trade | undefined>;

  // Alerts
  getUserAlerts(userId: string, unreadOnly?: boolean): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertRead(id: string): Promise<Alert | undefined>;

  // Portfolio Metrics
  getUserPortfolioMetrics(userId: string): Promise<PortfolioMetrics | undefined>;
  updatePortfolioMetrics(userId: string, metrics: InsertPortfolioMetrics): Promise<PortfolioMetrics>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Exchanges
  async getUserExchanges(userId: string): Promise<Exchange[]> {
    return await db.select().from(exchanges).where(eq(exchanges.userId, userId));
  }

  async createExchange(exchange: InsertExchange): Promise<Exchange> {
    const [newExchange] = await db.insert(exchanges).values(exchange).returning();
    return newExchange;
  }

  async updateExchange(id: string, updates: Partial<Exchange>): Promise<Exchange | undefined> {
    const [updated] = await db.update(exchanges)
      .set(updates)
      .where(eq(exchanges.id, id))
      .returning();
    return updated || undefined;
  }

  // Trading Strategies
  async getUserStrategies(userId: string): Promise<TradingStrategy[]> {
    return await db.select().from(tradingStrategies).where(eq(tradingStrategies.userId, userId));
  }

  async createStrategy(strategy: InsertTradingStrategy): Promise<TradingStrategy> {
    const [newStrategy] = await db.insert(tradingStrategies).values(strategy).returning();
    return newStrategy;
  }

  async updateStrategy(id: string, updates: Partial<TradingStrategy>): Promise<TradingStrategy | undefined> {
    const [updated] = await db.update(tradingStrategies)
      .set(updates)
      .where(eq(tradingStrategies.id, id))
      .returning();
    return updated || undefined;
  }

  // Positions
  async getUserPositions(userId: string, isOpen?: boolean): Promise<Position[]> {
    const conditions = [eq(positions.userId, userId)];
    if (isOpen !== undefined) {
      conditions.push(eq(positions.isOpen, isOpen));
    }
    return await db.select().from(positions).where(and(...conditions)).orderBy(desc(positions.openedAt));
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const [newPosition] = await db.insert(positions).values(position).returning();
    return newPosition;
  }

  async updatePosition(id: string, updates: Partial<Position>): Promise<Position | undefined> {
    const [updated] = await db.update(positions)
      .set(updates)
      .where(eq(positions.id, id))
      .returning();
    return updated || undefined;
  }

  async closePosition(id: string): Promise<Position | undefined> {
    const [closed] = await db.update(positions)
      .set({ isOpen: false, closedAt: new Date() })
      .where(eq(positions.id, id))
      .returning();
    return closed || undefined;
  }

  // Trades
  async getUserTrades(userId: string): Promise<Trade[]> {
    return await db.select().from(trades).where(eq(trades.userId, userId)).orderBy(desc(trades.createdAt));
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [newTrade] = await db.insert(trades).values(trade).returning();
    return newTrade;
  }

  async updateTrade(id: string, updates: Partial<Trade>): Promise<Trade | undefined> {
    const [updated] = await db.update(trades)
      .set(updates)
      .where(eq(trades.id, id))
      .returning();
    return updated || undefined;
  }

  // Alerts
  async getUserAlerts(userId: string, unreadOnly?: boolean): Promise<Alert[]> {
    const conditions = [eq(alerts.userId, userId)];
    if (unreadOnly) {
      conditions.push(eq(alerts.isRead, false));
    }
    return await db.select().from(alerts).where(and(...conditions)).orderBy(desc(alerts.createdAt));
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }

  async markAlertRead(id: string): Promise<Alert | undefined> {
    const [updated] = await db.update(alerts)
      .set({ isRead: true })
      .where(eq(alerts.id, id))
      .returning();
    return updated || undefined;
  }

  // Portfolio Metrics
  async getUserPortfolioMetrics(userId: string): Promise<PortfolioMetrics | undefined> {
    const [metrics] = await db.select().from(portfolioMetrics).where(eq(portfolioMetrics.userId, userId));
    return metrics || undefined;
  }

  async updatePortfolioMetrics(userId: string, metrics: InsertPortfolioMetrics): Promise<PortfolioMetrics> {
    const existing = await this.getUserPortfolioMetrics(userId);
    
    if (existing) {
      const [updated] = await db.update(portfolioMetrics)
        .set({ ...metrics, updatedAt: new Date() })
        .where(eq(portfolioMetrics.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(portfolioMetrics).values(metrics).returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
