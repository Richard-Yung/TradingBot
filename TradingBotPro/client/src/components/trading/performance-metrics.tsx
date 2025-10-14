import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PortfolioMetrics {
  sharpeRatio: string;
  maxDrawdown: string;
  profitFactor: string;
  totalTrades: number;
}

export default function PerformanceMetrics() {
  const { data: portfolio, isLoading } = useQuery<{ metrics: PortfolioMetrics }>({
    queryKey: ["/api/portfolio"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 bg-muted rounded w-20"></div>
                <div className="h-4 bg-muted rounded w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!portfolio) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No performance data available</p>
        </CardContent>
      </Card>
    );
  }

  const { metrics } = portfolio;

  const performanceItems = [
    {
      label: "Sharpe Ratio",
      value: parseFloat(metrics.sharpeRatio).toFixed(2),
      testId: "sharpe-ratio",
    },
    {
      label: "Max Drawdown",
      value: `-${parseFloat(metrics.maxDrawdown).toFixed(1)}%`,
      color: "text-red-500",
      testId: "max-drawdown",
    },
    {
      label: "Profit Factor",
      value: parseFloat(metrics.profitFactor).toFixed(2),
      color: parseFloat(metrics.profitFactor) > 1 ? "text-green-500" : "text-red-500",
      testId: "profit-factor",
    },
    {
      label: "Total Trades",
      value: metrics.totalTrades.toString(),
      testId: "total-trades",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {performanceItems.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{item.label}</span>
            <span
              className={`text-sm font-medium ${item.color || "text-foreground"}`}
              data-testid={item.testId}
            >
              {item.value}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
