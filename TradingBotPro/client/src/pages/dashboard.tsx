import { useEffect } from "react";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import PortfolioOverview from "@/components/trading/portfolio-overview";
import TradingChart from "@/components/trading/trading-chart";
import StrategySelector from "@/components/trading/strategy-selector";
import OrderPanel from "@/components/trading/order-panel";
import PositionsTable from "@/components/trading/positions-table";
import PerformanceMetrics from "@/components/trading/performance-metrics";
import AlertsPanel from "@/components/trading/alerts-panel";
import { useWebSocket } from "@/hooks/use-websocket";

export default function Dashboard() {
  const { connect, disconnect } = useWebSocket();

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <PortfolioOverview />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <TradingChart />
                <StrategySelector />
              </div>
              
              <div className="space-y-6">
                <OrderPanel />
                <PerformanceMetrics />
                <AlertsPanel />
              </div>
            </div>
            
            <PositionsTable />
          </div>
        </main>
      </div>
    </div>
  );
}
