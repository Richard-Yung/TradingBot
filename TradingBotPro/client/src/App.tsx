import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import MarketAnalysis from "@/pages/market-analysis";
import TradingOpportunities from "@/pages/trading-opportunities";
import EconomicCalendar from "@/pages/economic-calendar";
import PerformanceHistory from "@/pages/performance-history";
import AutoActions from "@/pages/auto-actions";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/analysis" component={MarketAnalysis} />
      <Route path="/opportunities" component={TradingOpportunities} />
      <Route path="/calendar" component={EconomicCalendar} />
      <Route path="/performance" component={PerformanceHistory} />
      <Route path="/auto-actions" component={AutoActions} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
