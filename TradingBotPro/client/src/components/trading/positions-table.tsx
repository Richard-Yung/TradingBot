import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Position {
  id: string;
  symbol: string;
  side: "LONG" | "SHORT";
  size: string;
  entryPrice: string;
  currentPrice: string;
  pnl: string;
  pnlPercentage: string;
  isOpen: boolean;
}

export default function PositionsTable() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: positions, isLoading } = useQuery<Position[]>({
    queryKey: ["/api/positions"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const closePositionMutation = useMutation({
    mutationFn: async (positionId: string) => {
      return apiRequest("POST", `/api/positions/${positionId}/close`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({
        title: "Position Closed",
        description: "Position closed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to close position",
        variant: "destructive",
      });
    },
  });

  const getSymbolIcon = (symbol: string) => {
    if (symbol.includes("BTC")) return "₿";
    if (symbol.includes("ETH")) return "Ξ";
    if (symbol.includes("EUR")) return "€";
    if (symbol.includes("GBP")) return "£";
    return "📈";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Positions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Positions</CardTitle>
      </CardHeader>
      <CardContent>
        {!positions || positions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground" data-testid="no-positions">
              No active positions
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Entry Price</TableHead>
                  <TableHead>Current Price</TableHead>
                  <TableHead>P&L</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((position) => {
                  const pnl = parseFloat(position.pnl || "0");
                  const pnlPercentage = parseFloat(position.pnlPercentage || "0");
                  const isPositive = pnl >= 0;

                  return (
                    <TableRow
                      key={position.id}
                      className="hover:bg-muted/30"
                      data-testid={`position-row-${position.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{getSymbolIcon(position.symbol)}</span>
                          <span className="font-medium" data-testid={`symbol-${position.symbol}`}>
                            {position.symbol}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={position.side === "LONG" ? "default" : "secondary"}
                          className={
                            position.side === "LONG"
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-red-600 hover:bg-red-700"
                          }
                          data-testid={`side-${position.side.toLowerCase()}`}
                        >
                          {position.side}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm" data-testid="position-size">
                        {parseFloat(position.size).toFixed(4)} {position.symbol.split('/')[0]}
                      </TableCell>
                      <TableCell className="text-sm" data-testid="entry-price">
                        ${parseFloat(position.entryPrice).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm" data-testid="current-price">
                        ${parseFloat(position.currentPrice).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span
                            className={`font-medium ${isPositive ? "text-green-500" : "text-red-500"}`}
                            data-testid="pnl-amount"
                          >
                            {isPositive ? "+" : ""}${Math.abs(pnl).toFixed(2)}
                          </span>
                          <span
                            className={`text-xs ${isPositive ? "text-green-500" : "text-red-500"}`}
                            data-testid="pnl-percentage"
                          >
                            {isPositive ? "+" : ""}{pnlPercentage.toFixed(2)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => closePositionMutation.mutate(position.id)}
                          disabled={closePositionMutation.isPending}
                          className="text-red-500 hover:text-red-600"
                          data-testid={`close-position-${position.id}`}
                        >
                          Close
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
