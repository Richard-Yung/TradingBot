import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

interface WebSocketMessage {
  type: string;
  data: any;
}

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
}

class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, AuthenticatedWebSocket[]> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', (ws: AuthenticatedWebSocket, request) => {
      console.log('WebSocket client connected');

      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          
          if (message.type === 'authenticate' && message.userId) {
            ws.userId = message.userId;
            
            // Add to user's client list
            if (!this.clients.has(message.userId)) {
              this.clients.set(message.userId, []);
            }
            this.clients.get(message.userId)!.push(ws);
            
            // Send authentication success
            this.sendToClient(ws, {
              type: 'authenticated',
              data: { userId: message.userId }
            });
            
            console.log(`User ${message.userId} authenticated`);
          }
        } catch (error) {
          console.error('WebSocket message parsing error:', error);
        }
      });

      ws.on('close', () => {
        if (ws.userId) {
          // Remove from user's client list
          const userClients = this.clients.get(ws.userId);
          if (userClients) {
            const index = userClients.indexOf(ws);
            if (index > -1) {
              userClients.splice(index, 1);
            }
            
            // Clean up empty arrays
            if (userClients.length === 0) {
              this.clients.delete(ws.userId);
            }
          }
          
          console.log(`User ${ws.userId} disconnected`);
        }
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
  }

  private sendToClient(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  public sendToUser(userId: string, message: WebSocketMessage) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      userClients.forEach(client => {
        this.sendToClient(client, message);
      });
    }
  }

  public broadcast(message: WebSocketMessage) {
    if (this.wss) {
      this.wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });
    }
  }

  public getConnectedUsers(): string[] {
    return Array.from(this.clients.keys());
  }
}

export const websocketService = new WebSocketService();
