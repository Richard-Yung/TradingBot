# TradingBot Pro

## Overview

TradingBot Pro is a comprehensive multi-platform trading bot application that provides automated trading capabilities across multiple exchanges. The system enables users to connect their own exchange accounts via API keys and execute automated trading strategies. It features a React-based frontend with a Node.js/Express backend, real-time WebSocket communication, and PostgreSQL database storage with Drizzle ORM for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query for server state and caching
- **Real-time Communication**: WebSocket client for live market data and trade updates
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful API with structured error handling
- **Real-time Features**: WebSocket server for bidirectional communication
- **Session Management**: Express session handling with request/response logging middleware

### Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database queries
- **Schema Management**: Database migrations handled via drizzle-kit
- **Connection**: Connection pooling with @neondatabase/serverless

### Core Data Models
- **Users**: Authentication and user preferences
- **Exchanges**: API key storage for different trading platforms
- **Trading Strategies**: Strategy configurations and parameters
- **Positions**: Open and closed trading positions
- **Trades**: Individual trade executions and history
- **Alerts**: User notifications and system alerts
- **Portfolio Metrics**: Performance calculations and statistics

### Trading Engine
- **Multi-Exchange Support**: Designed for Binance, MetaTrader 5, OANDA, and others
- **Order Types**: Market, limit, and stop orders with advanced features
- **Risk Management**: Stop-loss, take-profit, and position sizing
- **Paper Trading**: Demo trading functionality for testing strategies
- **Strategy Engine**: Pluggable trading strategies (scalping, swing, arbitrage, grid, trend)

### Security Architecture
- **API Key Encryption**: Secure storage of exchange API credentials
- **Environment Variables**: Sensitive configuration via environment variables
- **CORS**: Cross-origin resource sharing configuration
- **Input Validation**: Request validation using Zod schemas

### Real-time Features
- **Market Data**: Live price feeds and market updates
- **Position Updates**: Real-time P&L calculations
- **Trade Notifications**: Instant trade execution alerts
- **System Monitoring**: Connection status and system health

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **WebSockets**: Native WebSocket implementation for real-time communication
- **Session Storage**: PostgreSQL-based session storage with connect-pg-simple

### UI Components and Styling
- **Design System**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Icons**: Lucide React icon library
- **Charts**: Recharts for data visualization (referenced in chart components)

### Development Tools
- **Build System**: Vite with React plugin and runtime error overlay
- **Code Quality**: TypeScript for static typing
- **Development Environment**: Replit-specific plugins for cartographer and development banner

### Trading and Market Data
- **Exchange APIs**: Designed to integrate with Binance, MetaTrader 5, OANDA, Kraken
- **Market Data**: Real-time price feeds (simulated in development)
- **Order Execution**: RESTful API endpoints for trade management

### Monitoring and Notifications
- **Alerting System**: Multi-channel notification support (email, SMS, Telegram, Discord, WhatsApp)
- **Performance Metrics**: Sharpe ratio, drawdown calculations, win rate tracking
- **System Health**: WebSocket connection monitoring and reconnection logic