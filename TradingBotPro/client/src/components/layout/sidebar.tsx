import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Wallet, 
  Bot, 
  History, 
  Settings, 
  Plus,
  Wifi,
  WifiOff,
  TrendingUp,
  Target,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: BarChart3, label: "Dashboard", testId: "nav-dashboard" },
    { href: "/analysis", icon: TrendingUp, label: "Analyse Marchés", testId: "nav-analysis" },
    { href: "/opportunities", icon: Target, label: "Opportunités", testId: "nav-opportunities" },
    { href: "/calendar", icon: Calendar, label: "Calendrier Éco", testId: "nav-calendar" },
    { href: "/performance", icon: History, label: "Performances", testId: "nav-performance" },
    { href: "/auto-actions", icon: Bot, label: "Actions Auto", testId: "nav-auto-actions" },
    { href: "/settings", icon: Settings, label: "Paramètres", testId: "nav-settings" },
  ];

  const exchanges = [
    { name: "Binance", status: "connected" },
    { name: "MetaTrader 5", status: "connected" },
    { name: "OANDA", status: "connecting" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border overflow-y-auto">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent"
                )}
                data-testid={item.testId}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border">
        <h3 className="text-sm font-semibold mb-3">Exchange Connections</h3>
        <div className="space-y-2">
          {exchanges.map((exchange) => (
            <div
              key={exchange.name}
              className="flex items-center justify-between p-2 bg-secondary rounded-lg"
              data-testid={`exchange-connection-${exchange.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <span className="text-sm">{exchange.name}</span>
              <div className="flex items-center space-x-1">
                {exchange.status === "connected" ? (
                  <Wifi className="w-3 h-3 text-green-500" />
                ) : (
                  <WifiOff className="w-3 h-3 text-yellow-500" />
                )}
                <span className={cn(
                  "text-xs",
                  exchange.status === "connected" 
                    ? "text-green-500" 
                    : "text-yellow-500"
                )}>
                  {exchange.status === "connected" ? "Connected" : "Connecting"}
                </span>
              </div>
            </div>
          ))}
          
          <Button
            variant="outline"
            className="w-full justify-center"
            data-testid="add-exchange-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Exchange
          </Button>
        </div>
      </div>
    </aside>
  );
}
