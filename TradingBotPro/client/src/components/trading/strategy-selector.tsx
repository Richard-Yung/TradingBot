import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, TrendingUp, Scale, Grid3X3, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Strategy {
  id: string;
  name: string;
  icon: any;
  description: string;
  isActive?: boolean;
}

export default function StrategySelector() {
  const [selectedStrategy, setSelectedStrategy] = useState("scalping");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const strategies: Strategy[] = [
    {
      id: "scalping",
      name: "Scalping",
      icon: Zap,
      description: "Quick trades for small profits",
      isActive: selectedStrategy === "scalping",
    },
    {
      id: "swing",
      name: "Swing",
      icon: TrendingUp,
      description: "Medium-term trend following",
    },
    {
      id: "arbitrage",
      name: "Arbitrage",
      icon: Scale,
      description: "Price difference exploitation",
    },
    {
      id: "grid",
      name: "Grid",
      icon: Grid3X3,
      description: "Automated grid trading",
    },
    {
      id: "trend",
      name: "Trend",
      icon: BarChart3,
      description: "Long-term trend analysis",
    },
  ];

  const activateStrategyMutation = useMutation({
    mutationFn: async (strategyName: string) => {
      return apiRequest("POST", "/api/strategies", {
        name: strategyName,
        config: {
          type: strategyName,
          parameters: getDefaultConfig(strategyName),
        },
      });
    },
    onSuccess: (_, strategyName) => {
      setSelectedStrategy(strategyName);
      queryClient.invalidateQueries({ queryKey: ["/api/strategies"] });
      toast({
        title: "Strategy Activated",
        description: `${strategyName} strategy is now active`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to activate strategy",
        variant: "destructive",
      });
    },
  });

  const getDefaultConfig = (strategyName: string) => {
    const configs: { [key: string]: any } = {
      scalping: { timeframe: "1m", profitTarget: 0.5, stopLoss: 0.2 },
      swing: { timeframe: "4h", profitTarget: 3.0, stopLoss: 1.5 },
      arbitrage: { minSpread: 0.1, maxExposure: 10000 },
      grid: { gridSize: 0.5, numberOfGrids: 10, investment: 1000 },
      trend: { timeframe: "1d", trendPeriod: 20, confirmationPeriod: 5 },
    };
    return configs[strategyName] || {};
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trading Strategies</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {strategies.map((strategy) => {
            const Icon = strategy.icon;
            const isActive = strategy.id === selectedStrategy;
            
            return (
              <Button
                key={strategy.id}
                variant={isActive ? "default" : "secondary"}
                className="flex flex-col items-center p-4 h-auto space-y-2"
                onClick={() => activateStrategyMutation.mutate(strategy.id)}
                disabled={activateStrategyMutation.isPending}
                data-testid={`strategy-${strategy.id}`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{strategy.name}</span>
                {isActive && (
                  <span className="text-xs opacity-75">Active</span>
                )}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
