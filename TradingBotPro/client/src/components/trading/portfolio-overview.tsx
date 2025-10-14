import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, TrendingUp, Layers, Target, ArrowUp, ArrowDown } from "lucide-react";

interface PortfolioMetrics {
  totalBalance: string;
  totalPnl: string;
  winRate: string;
  sharpeRatio: string;
  maxDrawdown: string;
  profitFactor: string;
  totalTrades: number;
}

interface PortfolioData {
  metrics: PortfolioMetrics;
  positions: any[];
}

export default function PortfolioOverview() {
  const { data: portfolio, isLoading } = useQuery<PortfolioData>({
    queryKey: ["/api/portfolio"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded mb-2"></div>
              <div className="h-8 bg-muted rounded mb-2"></div>
              <div className="h-3 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Failed to load portfolio data</p>
      </div>
    );
  }

  const { metrics, positions } = portfolio;
  const totalPnl = parseFloat(metrics.totalPnl);
  const isPositive = totalPnl >= 0;

  const cards = [
    {
      title: "Total Balance",
      value: `$${parseFloat(metrics.totalBalance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: "+12.3% (24h)",
      icon: Wallet,
      iconColor: "text-primary",
      testId: "total-balance",
    },
    {
      title: "Total P&L",
      value: `${isPositive ? '+' : ''}$${Math.abs(totalPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: `${isPositive ? '+' : '-'}${Math.abs(totalPnl / parseFloat(metrics.totalBalance) * 100).toFixed(1)}% ROI`,
      icon: TrendingUp,
      iconColor: isPositive ? "text-green-500" : "text-red-500",
      valueColor: isPositive ? "text-green-500" : "text-red-500",
      testId: "total-pnl",
    },
    {
      title: "Active Positions",
      value: positions.length.toString(),
      change: `${positions.filter(p => p.side === 'LONG').length} Long, ${positions.filter(p => p.side === 'SHORT').length} Short`,
      icon: Layers,
      iconColor: "text-warning",
      testId: "active-positions",
    },
    {
      title: "Win Rate",
      value: `${parseFloat(metrics.winRate).toFixed(1)}%`,
      change: "Last 30 days",
      icon: Target,
      iconColor: "text-primary",
      testId: "win-rate",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        
        return (
          <Card key={card.title} className="metric-card transition-all hover:shadow-lg hover:-translate-y-1">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{card.title}</span>
                <Icon className={`h-4 w-4 ${card.iconColor}`} />
              </div>
              <div className={`text-2xl font-bold ${card.valueColor || 'text-foreground'}`} data-testid={card.testId}>
                {card.value}
              </div>
              <div className="text-sm text-muted-foreground flex items-center mt-1">
                {card.change.includes('+') && (
                  <ArrowUp className="w-3 h-3 mr-1 text-green-500" />
                )}
                {card.change.includes('-') && (
                  <ArrowDown className="w-3 h-3 mr-1 text-red-500" />
                )}
                {card.change}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
