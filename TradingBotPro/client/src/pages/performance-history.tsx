import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  History, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Download,
  Filter,
  Calendar,
  DollarSign
} from "lucide-react";

interface TradeHistory {
  id: string;
  symbol: string;
  type: "market" | "limit" | "stop";
  side: "buy" | "sell";
  amount: string;
  entryPrice: string;
  exitPrice?: string;
  pnl: string;
  pnlPercentage: string;
  fee: string;
  status: "filled" | "pending" | "cancelled";
  executedAt: string;
  strategy?: string;
  duration?: string;
}

interface PerformanceStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalPnl: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  bestTrade: number;
  worstTrade: number;
}

export default function PerformanceHistory() {
  const [dateRange, setDateRange] = useState("7d");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [strategyFilter, setStrategyFilter] = useState("ALL");

  // Mock performance stats
  const { data: stats, isLoading: loadingStats } = useQuery<PerformanceStats>({
    queryKey: ["/api/performance-stats", dateRange],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return {
        totalTrades: 47,
        winningTrades: 32,
        losingTrades: 15,
        winRate: 68.1,
        totalPnl: 2847.50,
        avgWin: 156.30,
        avgLoss: -89.20,
        profitFactor: 2.41,
        sharpeRatio: 1.85,
        maxDrawdown: -8.2,
        bestTrade: 485.30,
        worstTrade: -245.80,
      };
    },
  });

  // Mock trade history
  const { data: trades, isLoading: loadingTrades } = useQuery<TradeHistory[]>({
    queryKey: ["/api/trade-history", dateRange, statusFilter, strategyFilter],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const allTrades: TradeHistory[] = [
        {
          id: "1",
          symbol: "BTC/USDT",
          type: "limit" as const,
          side: "buy" as const,
          amount: "0.1",
          entryPrice: "43200.00",
          exitPrice: "43580.00",
          pnl: "38.00",
          pnlPercentage: "0.88",
          fee: "2.16",
          status: "filled" as const,
          executedAt: "2024-09-04 14:32:18",
          strategy: "Scalping",
          duration: "2h 15m",
        },
        {
          id: "2",
          symbol: "EUR/USD",
          type: "market" as const,
          side: "sell" as const,
          amount: "1000",
          entryPrice: "1.0875",
          exitPrice: "1.0845",
          pnl: "-30.00",
          pnlPercentage: "-0.28",
          fee: "0.54",
          status: "filled" as const,
          executedAt: "2024-09-04 12:15:42",
          strategy: "Swing",
          duration: "4h 32m",
        },
        {
          id: "3",
          symbol: "ETH/USDT",
          type: "limit" as const,
          side: "buy" as const,
          amount: "2.5",
          entryPrice: "2640.00",
          pnl: "0.00",
          pnlPercentage: "0.00",
          fee: "0.00",
          status: "pending" as const,
          executedAt: "2024-09-04 16:45:00",
          strategy: "Grid",
        },
      ];
      
      return allTrades.filter(trade => {
        if (statusFilter !== "ALL" && trade.status !== statusFilter.toLowerCase()) return false;
        if (strategyFilter !== "ALL" && trade.strategy !== strategyFilter) return false;
        return true;
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "filled": return "bg-green-500";
      case "pending": return "bg-yellow-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getSideIcon = (side: string) => {
    return side === "buy" ? TrendingUp : TrendingDown;
  };

  const getSideColor = (side: string) => {
    return side === "buy" ? "text-green-500" : "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold" data-testid="performance-title">
                Suivi des Performances
              </h1>
              
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" data-testid="export-data">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>
            </div>

            {/* Statistiques de performance */}
            {loadingStats ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-6 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : stats ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Total Trades</div>
                    <div className="text-2xl font-bold" data-testid="total-trades">
                      {stats.totalTrades}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Taux de Réussite</div>
                    <div className="text-2xl font-bold text-green-500" data-testid="win-rate">
                      {stats.winRate.toFixed(1)}%
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">P&L Total</div>
                    <div className={`text-2xl font-bold ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`} data-testid="total-pnl">
                      {stats.totalPnl >= 0 ? '+' : ''}${stats.totalPnl.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Facteur de Profit</div>
                    <div className={`text-2xl font-bold ${stats.profitFactor >= 1 ? 'text-green-500' : 'text-red-500'}`} data-testid="profit-factor">
                      {stats.profitFactor.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Ratio de Sharpe</div>
                    <div className="text-2xl font-bold" data-testid="sharpe-ratio">
                      {stats.sharpeRatio.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Max Drawdown</div>
                    <div className="text-2xl font-bold text-red-500" data-testid="max-drawdown">
                      {stats.maxDrawdown.toFixed(1)}%
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Meilleur Trade</div>
                    <div className="text-2xl font-bold text-green-500" data-testid="best-trade">
                      +${stats.bestTrade.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-sm text-muted-foreground">Pire Trade</div>
                    <div className="text-2xl font-bold text-red-500" data-testid="worst-trade">
                      ${stats.worstTrade.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}

            {/* Filtres et historique */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <History className="h-5 w-5" />
                    <span>Historique des Trades</span>
                  </CardTitle>
                  
                  <div className="flex items-center space-x-2">
                    <Select value={dateRange} onValueChange={setDateRange}>
                      <SelectTrigger className="w-28" data-testid="date-range-selector">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1d">1J</SelectItem>
                        <SelectItem value="7d">7J</SelectItem>
                        <SelectItem value="30d">30J</SelectItem>
                        <SelectItem value="90d">90J</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-32" data-testid="status-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Tous statuts</SelectItem>
                        <SelectItem value="filled">Exécutés</SelectItem>
                        <SelectItem value="pending">En attente</SelectItem>
                        <SelectItem value="cancelled">Annulés</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={strategyFilter} onValueChange={setStrategyFilter}>
                      <SelectTrigger className="w-32" data-testid="strategy-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Toutes stratégies</SelectItem>
                        <SelectItem value="Scalping">Scalping</SelectItem>
                        <SelectItem value="Swing">Swing</SelectItem>
                        <SelectItem value="Grid">Grid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {loadingTrades ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : trades && trades.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date/Heure</TableHead>
                          <TableHead>Symbole</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Côté</TableHead>
                          <TableHead>Quantité</TableHead>
                          <TableHead>Prix Entrée</TableHead>
                          <TableHead>Prix Sortie</TableHead>
                          <TableHead>P&L</TableHead>
                          <TableHead>Stratégie</TableHead>
                          <TableHead>Statut</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trades.map((trade) => {
                          const SideIcon = getSideIcon(trade.side);
                          const pnl = parseFloat(trade.pnl || "0");
                          const isPositive = pnl >= 0;
                          
                          return (
                            <TableRow 
                              key={trade.id} 
                              className="hover:bg-muted/30"
                              data-testid={`trade-row-${trade.id}`}
                            >
                              <TableCell className="text-sm">
                                {new Date(trade.executedAt).toLocaleString('fr-FR')}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <span className="font-medium">{trade.symbol}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {trade.type.toUpperCase()}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-1">
                                  <SideIcon className={`h-4 w-4 ${getSideColor(trade.side)}`} />
                                  <span className={`font-medium ${getSideColor(trade.side)}`}>
                                    {trade.side.toUpperCase()}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">
                                {parseFloat(trade.amount).toFixed(4)}
                              </TableCell>
                              <TableCell className="text-sm">
                                ${parseFloat(trade.entryPrice).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-sm">
                                {trade.exitPrice ? `$${parseFloat(trade.exitPrice).toFixed(2)}` : "-"}
                              </TableCell>
                              <TableCell>
                                {trade.status === "filled" && pnl !== 0 ? (
                                  <div className="text-center">
                                    <div className={`font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                      {isPositive ? "+" : ""}${Math.abs(pnl).toFixed(2)}
                                    </div>
                                    <div className={`text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                      {trade.pnlPercentage && `${parseFloat(trade.pnlPercentage) > 0 ? '+' : ''}${parseFloat(trade.pnlPercentage).toFixed(2)}%`}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {trade.strategy && (
                                  <Badge variant="secondary" className="text-xs">
                                    {trade.strategy}
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  className={`${getStatusColor(trade.status)} text-white`}
                                  data-testid={`status-${trade.status}`}
                                >
                                  {trade.status === "filled" ? "Exécuté" : 
                                   trade.status === "pending" ? "En attente" : "Annulé"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground" data-testid="no-trades">
                      Aucun trade trouvé pour les critères sélectionnés
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}