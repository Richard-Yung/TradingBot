import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function OrderPanel() {
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [priceType, setPriceType] = useState<"market" | "limit" | "stop">("market");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [stopLoss, setStopLoss] = useState(false);
  const [takeProfit, setTakeProfit] = useState(false);
  const [trailingStop, setTrailingStop] = useState(false);
  const [paperTrading, setPaperTrading] = useState(true);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      toast({
        title: "Order Placed",
        description: `${orderType.toUpperCase()} order placed successfully`,
      });
      // Reset form
      setAmount("");
      setPrice("");
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    },
  });

  const handlePlaceOrder = () => {
    if (!amount || (!price && priceType !== "market")) {
      toast({
        title: "Invalid Order",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    placeOrderMutation.mutate({
      exchangeId: "demo-exchange", // In production, get from selected exchange
      symbol: "BTC/USDT", // In production, get from selected symbol
      type: priceType,
      side: orderType,
      amount,
      price: priceType === "market" ? undefined : price,
      isPaperTrade: paperTrading,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Place Order</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Button
            className={`flex-1 ${orderType === "buy" ? "bg-green-600 hover:bg-green-700" : ""}`}
            variant={orderType === "buy" ? "default" : "outline"}
            onClick={() => setOrderType("buy")}
            data-testid="buy-button"
          >
            BUY
          </Button>
          <Button
            className={`flex-1 ${orderType === "sell" ? "bg-red-600 hover:bg-red-700" : ""}`}
            variant={orderType === "sell" ? "default" : "outline"}
            onClick={() => setOrderType("sell")}
            data-testid="sell-button"
          >
            SELL
          </Button>
        </div>

        <div className="flex space-x-2">
          {["market", "limit", "stop"].map((type) => (
            <Button
              key={type}
              variant={priceType === type ? "default" : "secondary"}
              size="sm"
              className="flex-1"
              onClick={() => setPriceType(type as any)}
              data-testid={`${type}-order-type`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="amount" className="text-xs text-muted-foreground">
              Amount
            </Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              data-testid="amount-input"
            />
          </div>

          {priceType !== "market" && (
            <div>
              <Label htmlFor="price" className="text-xs text-muted-foreground">
                Price (USDT)
              </Label>
              <Input
                id="price"
                type="number"
                placeholder="43,287.50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                data-testid="price-input"
              />
            </div>
          )}
        </div>

        <div className="border-t border-border pt-4 space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="stop-loss"
              checked={stopLoss}
              onCheckedChange={(checked) => setStopLoss(checked as boolean)}
              data-testid="stop-loss-checkbox"
            />
            <Label htmlFor="stop-loss" className="text-sm">
              Stop Loss
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="take-profit"
              checked={takeProfit}
              onCheckedChange={(checked) => setTakeProfit(checked as boolean)}
              data-testid="take-profit-checkbox"
            />
            <Label htmlFor="take-profit" className="text-sm">
              Take Profit
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="trailing-stop"
              checked={trailingStop}
              onCheckedChange={(checked) => setTrailingStop(checked as boolean)}
              data-testid="trailing-stop-checkbox"
            />
            <Label htmlFor="trailing-stop" className="text-sm">
              Trailing Stop
            </Label>
          </div>
        </div>

        <div className="pt-2">
          <div className="text-xs text-muted-foreground mb-2">Paper Trading Mode</div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="paper-trading"
              checked={paperTrading}
              onCheckedChange={(checked) => setPaperTrading(checked as boolean)}
              data-testid="paper-trading-checkbox"
            />
            <Label htmlFor="paper-trading" className="text-sm">
              Simulate trades only
            </Label>
          </div>
        </div>

        <Button
          className="w-full"
          onClick={handlePlaceOrder}
          disabled={placeOrderMutation.isPending}
          data-testid="place-order-button"
        >
          {placeOrderMutation.isPending ? "Placing Order..." : "Place Order"}
        </Button>
      </CardContent>
    </Card>
  );
}
