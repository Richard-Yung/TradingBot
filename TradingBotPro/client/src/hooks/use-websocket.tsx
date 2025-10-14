import { useCallback, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface WebSocketMessage {
  type: string;
  data: any;
}

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      
      // Authenticate with demo user ID
      ws.send(JSON.stringify({
        type: "authenticate",
        userId: "demo-user",
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        
        switch (message.type) {
          case "authenticated":
            console.log("WebSocket authenticated");
            break;
            
          case "market_data":
            // Update market data in cache
            queryClient.setQueryData(["/api/market-data"], message.data);
            break;
            
          case "position_opened":
          case "position_closed":
            // Invalidate positions and portfolio queries
            queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
            queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
            break;
            
          case "portfolio_updated":
            // Update portfolio metrics
            queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
            break;
            
          case "alert":
            // Show toast notification
            toast({
              title: message.data.title,
              description: message.data.message,
            });
            // Invalidate alerts query
            queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
            break;
            
          default:
            console.log("Unknown WebSocket message type:", message.type);
        }
      } catch (error) {
        console.error("WebSocket message parsing error:", error);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      // Attempt to reconnect after 3 seconds
      setTimeout(() => {
        if (wsRef.current?.readyState !== WebSocket.OPEN) {
          connect();
        }
      }, 3000);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  }, [queryClient, toast]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    connect,
    disconnect,
    sendMessage,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
}
