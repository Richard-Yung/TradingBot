import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Bell, TrendingUp, Bot } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Alert {
  id: string;
  type: "price" | "trade" | "strategy";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AlertsPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: alerts, isLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const markReadMutation = useMutation({
    mutationFn: async (alertId: string) => {
      return apiRequest("PATCH", `/api/alerts/${alertId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "price": return Bell;
      case "trade": return TrendingUp;
      case "strategy": return Bot;
      default: return Bell;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case "price": return "bg-yellow-500/10 border-yellow-500/20";
      case "trade": return "bg-green-500/10 border-green-500/20";
      case "strategy": return "bg-blue-500/10 border-blue-500/20";
      default: return "bg-muted border-border";
    }
  };

  const getIndicatorColor = (type: string) => {
    switch (type) {
      case "price": return "bg-yellow-500";
      case "trade": return "bg-green-500";
      case "strategy": return "bg-blue-500";
      default: return "bg-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Alerts</CardTitle>
          <Settings className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Alerts</CardTitle>
        <Button variant="ghost" size="sm" data-testid="alerts-settings">
          <Settings className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {!alerts || alerts.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground text-sm" data-testid="no-alerts">
              No alerts
            </p>
          </div>
        ) : (
          alerts.slice(0, 5).map((alert) => {
            const Icon = getAlertIcon(alert.type);
            
            return (
              <div
                key={alert.id}
                className={`flex items-center space-x-3 p-3 rounded border ${getAlertColor(alert.type)} ${
                  !alert.isRead ? "opacity-100" : "opacity-60"
                }`}
                data-testid={`alert-${alert.id}`}
              >
                <div className={`w-2 h-2 rounded-full ${getIndicatorColor(alert.type)}`}></div>
                <Icon className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" data-testid="alert-title">
                    {alert.title}
                  </div>
                  <div className="text-xs text-muted-foreground truncate" data-testid="alert-message">
                    {alert.message}
                  </div>
                </div>
                {!alert.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markReadMutation.mutate(alert.id)}
                    data-testid={`mark-read-${alert.id}`}
                  >
                    <Badge className="h-2 w-2 p-0 bg-primary" />
                  </Button>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
