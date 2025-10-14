import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OrderRequest {
  exchangeId: string;
  symbol: string;
  type: "market" | "limit" | "stop";
  side: "buy" | "sell";
  amount: string;
  price?: string;
  stopLoss?: string;
  takeProfit?: string;
  isPaperTrade: boolean;
}

export function useTrading() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const placeOrderMutation = useMutation({
    mutationFn: async (order: OrderRequest) => {
      return apiRequest("POST", "/api/orders", order);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      toast({
        title: "Order Placed",
        description: `${variables.side.toUpperCase()} order for ${variables.symbol} placed successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    },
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

  const activateStrategyMutation = useMutation({
    mutationFn: async (strategyName: string) => {
      return apiRequest("POST", "/api/strategies", {
        name: strategyName,
        config: {
          type: strategyName,
          parameters: {},
        },
      });
    },
    onSuccess: (_, strategyName) => {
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

  return {
    placeOrder: placeOrderMutation.mutate,
    isPlacingOrder: placeOrderMutation.isPending,
    closePosition: closePositionMutation.mutate,
    isClosingPosition: closePositionMutation.isPending,
    activateStrategy: activateStrategyMutation.mutate,
    isActivatingStrategy: activateStrategyMutation.isPending,
  };
}
