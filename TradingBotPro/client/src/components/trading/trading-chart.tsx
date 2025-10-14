import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrendingUp } from "lucide-react";

export default function TradingChart() {
  const [selectedSymbol, setSelectedSymbol] = useState("BTC/USDT");
  const [selectedTimeframe, setSelectedTimeframe] = useState("1D");

  const symbols = [
    { value: "BTC/USDT", label: "BTC/USDT", price: "$43,287.50", change: "+2.4%" },
    { value: "ETH/USDT", label: "ETH/USDT", price: "$2,645.30", change: "+1.8%" },
    { value: "EUR/USD", label: "EUR/USD", price: "1.0875", change: "-0.3%" },
    { value: "GBP/USD", label: "GBP/USD", price: "1.2650", change: "+0.7%" },
  ];

  const timeframes = ["15M", "1H", "4H", "1D"];

  const currentSymbol = symbols.find(s => s.value === selectedSymbol);

  return (
    <Card>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-4">
          <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
            <SelectTrigger className="w-32" data-testid="symbol-selector">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {symbols.map((symbol) => (
                <SelectItem key={symbol.value} value={symbol.value} data-testid={`symbol-${symbol.value}`}>
                  {symbol.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {currentSymbol && (
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold" data-testid="current-price">
                {currentSymbol.price}
              </span>
              <span className={`text-sm ${currentSymbol.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`} data-testid="price-change">
                {currentSymbol.change}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {timeframes.map((timeframe) => (
            <Button
              key={timeframe}
              variant={selectedTimeframe === timeframe ? "default" : "secondary"}
              size="sm"
              onClick={() => setSelectedTimeframe(timeframe)}
              data-testid={`timeframe-${timeframe}`}
            >
              {timeframe}
            </Button>
          ))}
        </div>
      </div>
      
      <CardContent className="p-0">
        <div className="chart-placeholder h-80 flex items-center justify-center bg-gradient-to-br from-background to-muted/20">
          <div className="text-center">
            <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground" data-testid="chart-placeholder">
              TradingView Chart Integration
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {selectedSymbol} • {selectedTimeframe}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
