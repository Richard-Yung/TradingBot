import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrendingUp, TrendingDown, Activity, Target, BarChart3, Bot } from "lucide-react";

interface TechnicalIndicator {
  name: string;
  value: number;
  signal: "BUY" | "SELL" | "NEUTRAL";
  strength: number;
}

interface MarketAnalysis {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  indicators: TechnicalIndicator[];
  patterns: string[];
  support: number;
  resistance: number;
  volatility: number;
}

export default function MarketAnalysis() {
  const [selectedSymbol, setSelectedSymbol] = useState("BTC/USDT");
  const [timeframe, setTimeframe] = useState("1D");

  const symbols = [
    "BTC/USDT", "ETH/USDT", "BNB/USDT", "ADA/USDT", "XRP/USDT",
    "EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD"
  ];

  // Mock analysis data (in production, this would come from your analysis engine)
  const { data: analysis, isLoading } = useQuery<MarketAnalysis>({
    queryKey: ["/api/market-analysis", selectedSymbol, timeframe],
    queryFn: async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const basePrice = selectedSymbol.includes("BTC") ? 43287.50 : 
                       selectedSymbol.includes("ETH") ? 2645.30 :
                       selectedSymbol.includes("EUR") ? 1.0875 : 1.2650;
      
      return {
        symbol: selectedSymbol,
        price: basePrice + (Math.random() - 0.5) * basePrice * 0.02,
        change: (Math.random() - 0.5) * basePrice * 0.01,
        changePercent: (Math.random() - 0.5) * 4,
        indicators: [
          { name: "RSI (14)", value: 35 + Math.random() * 30, signal: "BUY", strength: 75 },
          { name: "MACD", value: Math.random() * 2 - 1, signal: "BUY", strength: 68 },
          { name: "EMA (20)", value: basePrice * (0.98 + Math.random() * 0.04), signal: "NEUTRAL", strength: 45 },
          { name: "Bollinger Lower", value: basePrice * 0.95, signal: "BUY", strength: 82 },
          { name: "Ichimoku Cloud", value: basePrice * 1.02, signal: "SELL", strength: 60 },
        ],
        patterns: ["Triangle Ascendant", "Support Dynamique"],
        support: basePrice * 0.95,
        resistance: basePrice * 1.05,
        volatility: 15 + Math.random() * 10,
      };
    },
    refetchInterval: 10000,
  });

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "BUY": return "bg-green-500 text-white";
      case "SELL": return "bg-red-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength >= 70) return "bg-green-500";
    if (strength >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold" data-testid="market-analysis-title">
                Analyse des Marchés
              </h1>
              
              <div className="flex items-center space-x-4">
                <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                  <SelectTrigger className="w-40" data-testid="symbol-selector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {symbols.map((symbol) => (
                      <SelectItem key={symbol} value={symbol}>
                        {symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="w-24" data-testid="timeframe-selector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["15M", "1H", "4H", "1D", "1W"].map((tf) => (
                      <SelectItem key={tf} value={tf}>
                        {tf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-8 bg-muted rounded mb-2"></div>
                      <div className="h-3 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : analysis ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Prix actuel et variations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Prix Actuel</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-2xl font-bold" data-testid="current-price">
                        ${analysis.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className={`text-sm ${analysis.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`} data-testid="price-change">
                        {analysis.changePercent >= 0 ? '+' : ''}{analysis.changePercent.toFixed(2)}%
                        ({analysis.changePercent >= 0 ? '+' : ''}${analysis.change.toFixed(2)})
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Support:</span>
                        <span className="font-medium" data-testid="support-level">
                          ${analysis.support.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Résistance:</span>
                        <span className="font-medium" data-testid="resistance-level">
                          ${analysis.resistance.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Volatilité:</span>
                        <span className="font-medium" data-testid="volatility">
                          {analysis.volatility.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Indicateurs techniques */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Activity className="h-5 w-5" />
                      <span>Indicateurs Techniques</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.indicators.map((indicator) => (
                        <div
                          key={indicator.name}
                          className="p-4 border border-border rounded-lg space-y-3"
                          data-testid={`indicator-${indicator.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{indicator.name}</span>
                            <Badge className={getSignalColor(indicator.signal)}>
                              {indicator.signal}
                            </Badge>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Valeur:</span>
                              <span className="font-medium">
                                {indicator.value.toFixed(2)}
                              </span>
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span>Force du signal:</span>
                                <span>{indicator.strength}%</span>
                              </div>
                              <Progress 
                                value={indicator.strength} 
                                className={`h-2 ${getStrengthColor(indicator.strength)}`}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Patterns détectés */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="h-5 w-5" />
                      <span>Patterns Détectés</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {analysis.patterns.length > 0 ? (
                      analysis.patterns.map((pattern, index) => (
                        <div
                          key={index}
                          className="p-3 bg-primary/10 border border-primary/20 rounded-lg"
                          data-testid={`pattern-${index}`}
                        >
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span className="text-sm font-medium">{pattern}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Pattern haussier détecté avec {Math.floor(Math.random() * 20 + 70)}% de probabilité
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground" data-testid="no-patterns">
                        Aucun pattern détecté
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Analyse IA */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Bot className="h-5 w-5" />
                      <span>Analyse IA</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Prédiction de prix */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Prédiction de Prix (24h)</h4>
                        <div className="p-4 bg-secondary/50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">Direction prévue:</span>
                            <div className="flex items-center space-x-1">
                              <TrendingUp className="h-4 w-4 text-green-500" />
                              <span className="text-green-500 font-medium" data-testid="price-prediction">
                                Haussier
                              </span>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Cible haute:</span>
                              <span className="font-medium" data-testid="target-high">
                                ${(analysis.price * 1.03).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Cible basse:</span>
                              <span className="font-medium" data-testid="target-low">
                                ${(analysis.price * 0.97).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Probabilité:</span>
                              <span className="font-medium text-green-500" data-testid="prediction-probability">
                                73%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Corrélations */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Corrélations</h4>
                        <div className="space-y-2">
                          {[
                            { asset: "S&P 500", correlation: 0.72, type: "positive" },
                            { asset: "Gold", correlation: -0.45, type: "negative" },
                            { asset: "DXY", correlation: -0.61, type: "negative" },
                          ].map((corr) => (
                            <div key={corr.asset} className="flex items-center justify-between text-sm">
                              <span>{corr.asset}:</span>
                              <div className="flex items-center space-x-2">
                                <span className={`font-medium ${
                                  corr.correlation > 0 ? 'text-green-500' : 'text-red-500'
                                }`}>
                                  {corr.correlation > 0 ? '+' : ''}{corr.correlation.toFixed(2)}
                                </span>
                                {corr.correlation > 0 ? (
                                  <TrendingUp className="h-3 w-3 text-green-500" />
                                ) : (
                                  <TrendingDown className="h-3 w-3 text-red-500" />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Résumé de l'analyse */}
                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                      <h4 className="font-medium mb-2">Résumé de l'Analyse IA</h4>
                      <p className="text-sm text-muted-foreground" data-testid="ai-summary">
                        Le {selectedSymbol} montre des signaux d'achat forts avec un RSI en zone de survente et un 
                        croisement haussier du MACD. Les patterns chartistes confirment une probable cassure vers le 
                        haut. Support solide à ${analysis.support.toFixed(2)}, objectif à ${analysis.resistance.toFixed(2)}.
                      </p>
                      
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-sm font-medium">Score global:</span>
                        <div className="flex items-center space-x-2">
                          <Progress value={75} className="w-20 h-2" />
                          <span className="text-sm font-bold text-green-500" data-testid="overall-score">
                            75/100
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Impossible de charger l'analyse</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}