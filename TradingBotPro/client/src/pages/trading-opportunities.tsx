import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  Shield, 
  DollarSign,
  Clock,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface TradingOpportunity {
  id: string;
  symbol: string;
  type: "BUY" | "SELL";
  currentPrice: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  probability: number;
  riskReward: number;
  timeframe: string;
  reasoning: string;
  indicators: string[];
  aiConfidence: number;
  estimatedDuration: string;
}

export default function TradingOpportunities() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filter, setFilter] = useState<"ALL" | "BUY" | "SELL">("ALL");

  // Mock opportunities data (in production, this would come from your AI analysis engine)
  const { data: opportunities, isLoading } = useQuery<TradingOpportunity[]>({
    queryKey: ["/api/trading-opportunities", filter],
    queryFn: async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const mockOpportunities: TradingOpportunity[] = [
        {
          id: "1",
          symbol: "BTC/USDT",
          type: "BUY",
          currentPrice: 43287.50,
          entryPrice: 43250.00,
          stopLoss: 42800.00,
          takeProfit: 44500.00,
          probability: 78,
          riskReward: 2.8,
          timeframe: "4H",
          reasoning: "RSI en zone de survente (29), croisement haussier MACD, cassure de résistance à 43,200",
          indicators: ["RSI < 30", "MACD Crossover", "Volume élevé"],
          aiConfidence: 84,
          estimatedDuration: "6-12h",
        },
        {
          id: "2", 
          symbol: "EUR/USD",
          type: "SELL",
          currentPrice: 1.0875,
          entryPrice: 1.0870,
          stopLoss: 1.0920,
          takeProfit: 1.0780,
          probability: 65,
          riskReward: 1.8,
          timeframe: "1D",
          reasoning: "Divergence baissière RSI, rejet de résistance majeure, NFP américain fort attendu",
          indicators: ["RSI Divergence", "Resistance Rejet", "News Impact"],
          aiConfidence: 71,
          estimatedDuration: "1-2 jours",
        },
        {
          id: "3",
          symbol: "ETH/USDT", 
          type: "BUY",
          currentPrice: 2645.30,
          entryPrice: 2640.00,
          stopLoss: 2580.00,
          takeProfit: 2780.00,
          probability: 82,
          riskReward: 2.3,
          timeframe: "1H",
          reasoning: "Triangle ascendant formé, EMA 20 > EMA 50, momentum haussier confirmé",
          indicators: ["Triangle Pattern", "EMA Golden Cross", "Volume Spike"],
          aiConfidence: 89,
          estimatedDuration: "2-4h",
        },
      ];
      
      return filter === "ALL" ? mockOpportunities : 
             mockOpportunities.filter(opp => opp.type === filter);
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const executeTradeMutation = useMutation({
    mutationFn: async (opportunity: TradingOpportunity) => {
      return apiRequest("POST", "/api/orders", {
        exchangeId: "demo-exchange",
        symbol: opportunity.symbol,
        type: "limit",
        side: opportunity.type.toLowerCase(),
        amount: "0.1", // Fixed amount for demo
        price: opportunity.entryPrice.toString(),
        stopLoss: opportunity.stopLoss.toString(),
        takeProfit: opportunity.takeProfit.toString(),
        isPaperTrade: true,
      });
    },
    onSuccess: (_, opportunity) => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      toast({
        title: "Trade Lancé",
        description: `Ordre ${opportunity.type} placé pour ${opportunity.symbol}`,
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de lancer le trade",
        variant: "destructive",
      });
    },
  });

  const getTypeIcon = (type: string) => {
    return type === "BUY" ? TrendingUp : TrendingDown;
  };

  const getTypeColor = (type: string) => {
    return type === "BUY" 
      ? "bg-green-500 hover:bg-green-600" 
      : "bg-red-500 hover:bg-red-600";
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-500";
    if (confidence >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold" data-testid="opportunities-title">
                Opportunités de Trading
              </h1>
              
              <div className="flex items-center space-x-2">
                {["ALL", "BUY", "SELL"].map((filterType) => (
                  <Button
                    key={filterType}
                    variant={filter === filterType ? "default" : "secondary"}
                    size="sm"
                    onClick={() => setFilter(filterType as any)}
                    data-testid={`filter-${filterType.toLowerCase()}`}
                  >
                    {filterType === "ALL" ? "Tous" : filterType === "BUY" ? "Achat" : "Vente"}
                  </Button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 bg-muted rounded mb-4"></div>
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-4 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : opportunities && opportunities.length > 0 ? (
              <div className="space-y-6">
                {opportunities.map((opportunity) => {
                  const TypeIcon = getTypeIcon(opportunity.type);
                  
                  return (
                    <Card key={opportunity.id} className="hover:shadow-lg transition-all">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${getTypeColor(opportunity.type)}`}>
                              <TypeIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-lg" data-testid={`opportunity-${opportunity.symbol}`}>
                                {opportunity.symbol}
                              </CardTitle>
                              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <Badge variant="outline" className={getTypeColor(opportunity.type)}>
                                  {opportunity.type}
                                </Badge>
                                <span>•</span>
                                <Clock className="h-3 w-3" />
                                <span>{opportunity.timeframe}</span>
                                <span>•</span>
                                <span>{opportunity.estimatedDuration}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">IA Confiance</div>
                            <div className={`text-lg font-bold ${getConfidenceColor(opportunity.aiConfidence)}`} data-testid="ai-confidence">
                              {opportunity.aiConfidence}%
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Prix et niveaux */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-sm flex items-center space-x-1">
                              <DollarSign className="h-4 w-4" />
                              <span>Prix & Niveaux</span>
                            </h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Prix actuel:</span>
                                <span className="font-medium" data-testid="current-price">
                                  ${opportunity.currentPrice.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Prix d'entrée:</span>
                                <span className="font-medium" data-testid="entry-price">
                                  ${opportunity.entryPrice.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Stop Loss:</span>
                                <span className="font-medium text-red-500" data-testid="stop-loss">
                                  ${opportunity.stopLoss.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Take Profit:</span>
                                <span className="font-medium text-green-500" data-testid="take-profit">
                                  ${opportunity.takeProfit.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Métriques de risque */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-sm flex items-center space-x-1">
                              <Shield className="h-4 w-4" />
                              <span>Risque & Rendement</span>
                            </h4>
                            <div className="space-y-3">
                              <div>
                                <div className="flex justify-between text-sm mb-1">
                                  <span>Probabilité:</span>
                                  <span className="font-medium">{opportunity.probability}%</span>
                                </div>
                                <Progress value={opportunity.probability} className="h-2" />
                              </div>
                              
                              <div className="flex justify-between text-sm">
                                <span>Risk/Reward:</span>
                                <span className="font-medium text-green-500" data-testid="risk-reward">
                                  1:{opportunity.riskReward.toFixed(1)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Indicateurs */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-sm flex items-center space-x-1">
                              <Target className="h-4 w-4" />
                              <span>Indicateurs</span>
                            </h4>
                            <div className="space-y-2">
                              {opportunity.indicators.map((indicator, index) => (
                                <Badge 
                                  key={index} 
                                  variant="secondary" 
                                  className="text-xs mr-2"
                                  data-testid={`indicator-${index}`}
                                >
                                  {indicator}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        <Separator />

                        {/* Explication du signal */}
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm flex items-center space-x-1">
                            <Brain className="h-4 w-4" />
                            <span>Explication du Signal</span>
                          </h4>
                          <p className="text-sm text-muted-foreground" data-testid="signal-reasoning">
                            {opportunity.reasoning}
                          </p>
                        </div>

                        <Separator />

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            <span>Généré par IA • </span>
                            <span>Dernière mise à jour il y a 2 minutes</span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm" data-testid="analyze-button">
                              Analyser
                            </Button>
                            <Button
                              className={`${getTypeColor(opportunity.type)} text-white`}
                              size="sm"
                              onClick={() => executeTradeMutation.mutate(opportunity)}
                              disabled={executeTradeMutation.isPending}
                              data-testid={`execute-trade-${opportunity.id}`}
                            >
                              <Zap className="h-4 w-4 mr-2" />
                              {executeTradeMutation.isPending ? "Execution..." : "Lancer le Trade"}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground" data-testid="no-opportunities">
                  Aucune opportunité détectée pour le moment
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  L'IA analyse en continu les marchés pour identifier de nouvelles opportunités
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}