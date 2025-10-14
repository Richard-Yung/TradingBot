import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar,
  TrendingUp, 
  AlertTriangle,
  Globe,
  Clock,
  Star,
  ChevronRight
} from "lucide-react";

interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  currency: string;
  event: string;
  impact: "LOW" | "MEDIUM" | "HIGH";
  actual?: string;
  forecast?: string;
  previous?: string;
  description: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  affectedAssets: string[];
  timestamp: string;
  source: string;
}

export default function EconomicCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [newsFilter, setNewsFilter] = useState<"ALL" | "CRYPTO" | "FOREX" | "STOCKS">("ALL");

  // Mock economic events (in production, this would come from Investing.com API or similar)
  const { data: events, isLoading: loadingEvents } = useQuery<EconomicEvent[]>({
    queryKey: ["/api/economic-events", selectedDate],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return [
        {
          id: "1",
          time: "14:30",
          country: "États-Unis",
          currency: "USD",
          event: "Non-Farm Payrolls (NFP)",
          impact: "HIGH",
          actual: "198K",
          forecast: "185K",
          previous: "175K",
          description: "Nombre d'emplois créés dans le secteur non agricole",
        },
        {
          id: "2",
          time: "10:00",
          country: "Zone Euro",
          currency: "EUR",
          event: "Taux d'Inflation (YoY)",
          impact: "MEDIUM",
          forecast: "2.8%",
          previous: "2.9%",
          description: "Évolution annuelle des prix à la consommation",
        },
        {
          id: "3",
          time: "16:15",
          country: "États-Unis",
          currency: "USD",
          event: "Discours Powell (Fed)",
          impact: "HIGH",
          description: "Discours du président de la Réserve Fédérale sur la politique monétaire",
        },
      ];
    },
  });

  // Mock news data
  const { data: news, isLoading: loadingNews } = useQuery<NewsItem[]>({
    queryKey: ["/api/economic-news", newsFilter],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return [
        {
          id: "1",
          title: "Bitcoin franchit la résistance des 43 000$",
          summary: "Le BTC a cassé un niveau technique majeur avec un fort volume, ouvrant la voie vers 45 000$",
          impact: "POSITIVE",
          affectedAssets: ["BTC/USDT", "ETH/USDT"],
          timestamp: "Il y a 15 minutes",
          source: "CryptoNews",
        },
        {
          id: "2",
          title: "La BCE maintient ses taux directeurs",
          summary: "Décision conforme aux attentes, focus sur l'évolution de l'inflation dans la zone euro",
          impact: "NEUTRAL",
          affectedAssets: ["EUR/USD", "EUR/GBP"],
          timestamp: "Il y a 2 heures",
          source: "Reuters",
        },
        {
          id: "3",
          title: "Tensions géopolitiques : impact sur l'or",
          summary: "Les incertitudes géopolitiques soutiennent la demande d'actifs refuges",
          impact: "POSITIVE",
          affectedAssets: ["GOLD", "CHF"],
          timestamp: "Il y a 4 heures",
          source: "Bloomberg",
        },
      ];
    },
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "HIGH": return "bg-red-500";
      case "MEDIUM": return "bg-yellow-500";
      case "LOW": return "bg-green-500";
      case "POSITIVE": return "bg-green-500";
      case "NEGATIVE": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case "HIGH": return <AlertTriangle className="h-3 w-3" />;
      case "MEDIUM": return <Clock className="h-3 w-3" />;
      case "LOW": return <Star className="h-3 w-3" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold" data-testid="calendar-title">
              Calendrier Économique & Actualités
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Calendrier économique */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Événements Économiques</span>
                    </CardTitle>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="px-3 py-1 bg-secondary border border-border rounded text-sm"
                      data-testid="date-picker"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingEvents ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
                      ))}
                    </div>
                  ) : events && events.length > 0 ? (
                    <div className="space-y-4">
                      {events.map((event) => (
                        <div
                          key={event.id}
                          className="p-4 border border-border rounded-lg hover:bg-muted/30"
                          data-testid={`economic-event-${event.id}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Badge className={`${getImpactColor(event.impact)} text-white`}>
                                {getImpactIcon(event.impact)}
                                <span className="ml-1">{event.impact}</span>
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {event.time}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs bg-secondary px-2 py-1 rounded">
                                {event.currency}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {event.country}
                              </span>
                            </div>
                          </div>
                          
                          <h4 className="font-medium mb-2" data-testid="event-title">
                            {event.event}
                          </h4>
                          
                          <div className="flex items-center justify-between text-sm">
                            {event.actual && (
                              <div className="flex space-x-4">
                                <span>Actuel: <strong>{event.actual}</strong></span>
                                {event.forecast && <span>Prévu: {event.forecast}</span>}
                                {event.previous && <span>Précédent: {event.previous}</span>}
                              </div>
                            )}
                          </div>
                          
                          <p className="text-xs text-muted-foreground mt-2">
                            {event.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-6" data-testid="no-events">
                      Aucun événement pour cette date
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Actualités économiques */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Globe className="h-5 w-5" />
                      <span>Actualités</span>
                    </CardTitle>
                    
                    <div className="flex space-x-1">
                      {["ALL", "CRYPTO", "FOREX", "STOCKS"].map((filter) => (
                        <Button
                          key={filter}
                          variant={newsFilter === filter ? "default" : "secondary"}
                          size="sm"
                          onClick={() => setNewsFilter(filter as any)}
                          data-testid={`news-filter-${filter.toLowerCase()}`}
                        >
                          {filter === "ALL" ? "Tous" : 
                           filter === "CRYPTO" ? "Crypto" : 
                           filter === "FOREX" ? "Forex" : "Actions"}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingNews ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-20 bg-muted rounded animate-pulse"></div>
                      ))}
                    </div>
                  ) : news && news.length > 0 ? (
                    <div className="space-y-4">
                      {news.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 border border-border rounded-lg hover:bg-muted/30"
                          data-testid={`news-item-${item.id}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Badge 
                                variant="outline" 
                                className={`${getImpactColor(item.impact)} text-white border-none`}
                              >
                                {item.impact === "POSITIVE" ? "+" : 
                                 item.impact === "NEGATIVE" ? "-" : "○"}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {item.source}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {item.timestamp}
                            </span>
                          </div>
                          
                          <h4 className="font-medium mb-2" data-testid="news-title">
                            {item.title}
                          </h4>
                          
                          <p className="text-sm text-muted-foreground mb-3">
                            {item.summary}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex flex-wrap gap-1">
                              {item.affectedAssets.map((asset, index) => (
                                <Badge 
                                  key={index} 
                                  variant="secondary" 
                                  className="text-xs"
                                  data-testid={`affected-asset-${index}`}
                                >
                                  {asset}
                                </Badge>
                              ))}
                            </div>
                            
                            <Button variant="ghost" size="sm" data-testid="read-more">
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-6" data-testid="no-news">
                      Aucune actualité disponible
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}