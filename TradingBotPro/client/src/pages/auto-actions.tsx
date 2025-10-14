import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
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
  Bot, 
  TrendingUp, 
  TrendingDown, 
  Play, 
  Pause, 
  Activity,
  DollarSign,
  Target,
  Clock,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AutoTradeExecution {
  id: string;
  strategyName: string;
  symbol: string;
  type: "BUY" | "SELL";
  amount: string;
  entryPrice: string;
  exitPrice?: string;
  pnl: string;
  executedAt: string;
  status: "executed" | "pending" | "failed";
  reason: string;
}

interface BotPerformance {
  strategyName: string;
  isActive: boolean;
  totalExecutions: number;
  successfulTrades: number;
  successRate: number;
  totalPnl: number;
  avgPnl: number;
  lastExecution: string;
  risksManaged: number;
}

export default function AutoActions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [timeframe, setTimeframe] = useState("24h");

  // Mock auto-trade executions
  const { data: executions, isLoading: loadingExecutions } = useQuery<AutoTradeExecution[]>({
    queryKey: ["/api/auto-executions", timeframe],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return [
        {
          id: "1",
          strategyName: "Scalping BTC",
          symbol: "BTC/USDT",
          type: "BUY",
          amount: "0.05",
          entryPrice: "43180.00",
          exitPrice: "43245.00",
          pnl: "3.25",
          executedAt: "2024-09-04 14:22:15",
          status: "executed",
          reason: "RSI < 30, Volume spike détecté",
        },
        {
          id: "2",
          strategyName: "Grid EUR/USD",
          symbol: "EUR/USD",
          type: "SELL",
          amount: "500",
          entryPrice: "1.0885",
          exitPrice: "1.0875",
          pnl: "5.00",
          executedAt: "2024-09-04 13:45:32",
          status: "executed",
          reason: "Grid level atteint, profit target",
        },
        {
          id: "3",
          strategyName: "Trend Following ETH",
          symbol: "ETH/USDT",
          type: "BUY",
          amount: "1.2",
          entryPrice: "2640.00",
          pnl: "0.00",
          executedAt: "2024-09-04 16:10:18",
          status: "pending",
          reason: "EMA crossover signal, en attente d'exécution",
        },
      ];
    },
    refetchInterval: 10000,
  });

  // Mock bot performance data
  const { data: botStats, isLoading: loadingStats } = useQuery<BotPerformance[]>({
    queryKey: ["/api/bot-performance"],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return [
        {
          strategyName: "Scalping BTC",
          isActive: true,
          totalExecutions: 156,
          successfulTrades: 112,
          successRate: 71.8,
          totalPnl: 487.50,
          avgPnl: 3.12,
          lastExecution: "Il y a 15 minutes",
          risksManaged: 12,
        },
        {
          strategyName: "Grid EUR/USD",
          isActive: true,
          totalExecutions: 89,
          successfulTrades: 76,
          successRate: 85.4,
          totalPnl: 234.80,
          avgPnl: 2.64,
          lastExecution: "Il y a 32 minutes",
          risksManaged: 5,
        },
        {
          strategyName: "Trend Following ETH",
          isActive: false,
          totalExecutions: 23,
          successfulTrades: 18,
          successRate: 78.3,
          totalPnl: 156.20,
          avgPnl: 6.79,
          lastExecution: "Il y a 2 heures",
          risksManaged: 2,
        },
      ];
    },
  });

  const toggleBotMutation = useMutation({
    mutationFn: async ({ strategyName, isActive }: { strategyName: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/bot-strategy/${strategyName}`, {
        isActive: !isActive
      });
    },
    onSuccess: (_, { strategyName, isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bot-performance"] });
      toast({
        title: isActive ? "Bot Arrêté" : "Bot Démarré",
        description: `${strategyName} ${isActive ? 'désactivé' : 'activé'} avec succès`,
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "executed": return "bg-green-500";
      case "pending": return "bg-yellow-500";
      case "failed": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getTypeColor = (type: string) => {
    return type === "BUY" ? "text-green-500" : "text-red-500";
  };

  const getTypeIcon = (type: string) => {
    return type === "BUY" ? TrendingUp : TrendingDown;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold" data-testid="auto-actions-title">
                Actions Automatisées
              </h1>
              
              <div className="flex items-center space-x-2">
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="w-24" data-testid="timeframe-selector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1h">1H</SelectItem>
                    <SelectItem value="24h">24H</SelectItem>
                    <SelectItem value="7d">7J</SelectItem>
                    <SelectItem value="30d">30J</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Gestion des bots */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bot className="h-5 w-5" />
                  <span>Bots de Trading Automatiques</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-20 bg-muted rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : botStats ? (
                  <div className="space-y-4">
                    {botStats.map((bot) => (
                      <div
                        key={bot.strategyName}
                        className="p-4 border border-border rounded-lg"
                        data-testid={`bot-${bot.strategyName.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${bot.isActive ? 'bg-green-500' : 'bg-gray-500'}`}>
                              <Bot className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <h3 className="font-medium">{bot.strategyName}</h3>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                <span>Dernière exécution: {bot.lastExecution}</span>
                                <span>•</span>
                                <span>{bot.totalExecutions} exécutions</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <div className="text-sm text-muted-foreground">Statut</div>
                              <Badge className={`${bot.isActive ? 'bg-green-500' : 'bg-gray-500'} text-white`}>
                                {bot.isActive ? 'Actif' : 'Inactif'}
                              </Badge>
                            </div>
                            <Switch
                              checked={bot.isActive}
                              onCheckedChange={() => toggleBotMutation.mutate({
                                strategyName: bot.strategyName,
                                isActive: bot.isActive
                              })}
                              disabled={toggleBotMutation.isPending}
                              data-testid={`bot-toggle-${bot.strategyName.toLowerCase().replace(/\s+/g, '-')}`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                          <div className="text-center">
                            <div className="text-muted-foreground">Taux de Succès</div>
                            <div className="font-bold text-green-500" data-testid="success-rate">
                              {bot.successRate.toFixed(1)}%
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-muted-foreground">P&L Total</div>
                            <div className={`font-bold ${bot.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`} data-testid="total-pnl">
                              {bot.totalPnl >= 0 ? '+' : ''}${bot.totalPnl.toFixed(2)}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-muted-foreground">P&L Moyen</div>
                            <div className={`font-bold ${bot.avgPnl >= 0 ? 'text-green-500' : 'text-red-500'}`} data-testid="avg-pnl">
                              {bot.avgPnl >= 0 ? '+' : ''}${bot.avgPnl.toFixed(2)}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-muted-foreground">Trades Gagnants</div>
                            <div className="font-bold" data-testid="successful-trades">
                              {bot.successfulTrades}/{bot.totalExecutions}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-muted-foreground">Risques Gérés</div>
                            <div className="font-bold" data-testid="risks-managed">
                              {bot.risksManaged}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Historique des exécutions automatiques */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Historique des Exécutions Automatiques</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingExecutions ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : executions && executions.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date/Heure</TableHead>
                          <TableHead>Stratégie</TableHead>
                          <TableHead>Symbole</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Quantité</TableHead>
                          <TableHead>Prix Entrée</TableHead>
                          <TableHead>Prix Sortie</TableHead>
                          <TableHead>P&L</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Raison</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {executions.map((execution) => {
                          const TypeIcon = getTypeIcon(execution.type);
                          const pnl = parseFloat(execution.pnl || "0");
                          const isPositive = pnl >= 0;
                          
                          return (
                            <TableRow 
                              key={execution.id} 
                              className="hover:bg-muted/30"
                              data-testid={`execution-${execution.id}`}
                            >
                              <TableCell className="text-sm">
                                {new Date(execution.executedAt).toLocaleString('fr-FR')}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {execution.strategyName}
                                </Badge>
                              </TableCell>
                              <TableCell className="font-medium">
                                {execution.symbol}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-1">
                                  <TypeIcon className={`h-4 w-4 ${getTypeColor(execution.type)}`} />
                                  <span className={`font-medium ${getTypeColor(execution.type)}`}>
                                    {execution.type}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">
                                {parseFloat(execution.amount).toFixed(4)}
                              </TableCell>
                              <TableCell className="text-sm">
                                ${parseFloat(execution.entryPrice).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-sm">
                                {execution.exitPrice ? `$${parseFloat(execution.exitPrice).toFixed(2)}` : "-"}
                              </TableCell>
                              <TableCell>
                                {execution.status === "executed" && pnl !== 0 ? (
                                  <div className={`font-medium text-center ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                    {isPositive ? "+" : ""}${Math.abs(pnl).toFixed(2)}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge className={`${getStatusColor(execution.status)} text-white`}>
                                  {execution.status === "executed" ? "Exécuté" : 
                                   execution.status === "pending" ? "En cours" : "Échec"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                                {execution.reason}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground" data-testid="no-executions">
                      Aucune exécution automatique trouvée
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Les bots actifs commenceront à exécuter des trades selon leurs stratégies
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Résumé des profits/pertes automatisés */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Profit Total Auto</div>
                  <div className="text-2xl font-bold text-green-500" data-testid="auto-total-profit">
                    +$878.50
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Exécutions Aujourd'hui</div>
                  <div className="text-2xl font-bold" data-testid="executions-today">
                    27
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Taux Global</div>
                  <div className="text-2xl font-bold text-green-500" data-testid="global-success-rate">
                    78.2%
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Bots Actifs</div>
                  <div className="text-2xl font-bold" data-testid="active-bots">
                    2/3
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contrôles globaux */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Contrôles Globaux</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Automatisation Générale</h3>
                    <p className="text-sm text-muted-foreground">
                      Active/désactive tous les bots de trading automatique
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" data-testid="pause-all-bots">
                      <Pause className="h-4 w-4 mr-2" />
                      Tout Arrêter
                    </Button>
                    <Button variant="default" size="sm" data-testid="start-all-bots">
                      <Play className="h-4 w-4 mr-2" />
                      Tout Démarrer
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}