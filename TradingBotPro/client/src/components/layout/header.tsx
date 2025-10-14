import { Bell, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  const exchanges = [
    { name: "Binance", status: "online" },
    { name: "MT5", status: "online" },
    { name: "OANDA", status: "connecting" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-green-500";
      case "connecting": return "bg-yellow-500";
      default: return "bg-red-500";
    }
  };

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-chart-line text-primary-foreground text-sm"></i>
            </div>
            <h1 className="text-xl font-bold" data-testid="app-title">TradingBot Pro</h1>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" data-testid="language-selector">
                FR <ChevronDown className="ml-1 h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem data-testid="lang-fr">Français</DropdownMenuItem>
              <DropdownMenuItem data-testid="lang-en">English</DropdownMenuItem>
              <DropdownMenuItem data-testid="lang-de">Deutsch</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            {exchanges.map((exchange) => (
              <div key={exchange.name} className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${getStatusColor(exchange.status)} ${exchange.status === 'online' ? 'animate-pulse' : ''}`}></div>
                <span className="text-xs text-muted-foreground" data-testid={`exchange-${exchange.name.toLowerCase()}`}>
                  {exchange.name}
                </span>
              </div>
            ))}
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="relative" data-testid="notifications-button">
              <Bell className="h-4 w-4" />
              <Badge className="absolute -top-1 -right-1 h-2 w-2 p-0 bg-destructive" />
            </Button>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-primary-foreground" data-testid="user-avatar">
                  JD
                </span>
              </div>
              <span className="text-sm font-medium" data-testid="user-name">John Doe</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
