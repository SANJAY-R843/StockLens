/**
 * WebSocket Service for Real-Time Stock Updates
 * Provides real-time price updates and notifications to connected clients
 */

const WebSocket = require('ws');

class WebSocketService {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // clientId -> { ws, subscriptions, userId }
    this.priceUpdateInterval = null;
  }

  /**
   * Initialize WebSocket server
   */
  initialize(server) {
    this.wss = new WebSocket.Server({ server, path: '/ws' });

    this.wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId();
      
      this.clients.set(clientId, {
        ws,
        subscriptions: new Set(['*']), // Subscribe to all by default
        connectedAt: new Date(),
        userId: null
      });

      console.log(`📡 WebSocket client connected: ${clientId} (Total: ${this.clients.size})`);

      // Send welcome message
      this.sendToClient(clientId, {
        type: 'connected',
        clientId,
        message: 'Connected to StockLens real-time server',
        timestamp: new Date().toISOString()
      });

      ws.on('message', (message) => {
        this.handleMessage(clientId, message);
      });

      ws.on('close', () => {
        this.clients.delete(clientId);
        console.log(`📡 WebSocket client disconnected: ${clientId} (Total: ${this.clients.size})`);
      });

      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error.message);
      });
    });

    console.log('🚀 WebSocket server initialized on /ws');
    return this;
  }

  /**
   * Handle incoming messages from clients
   */
  handleMessage(clientId, message) {
    try {
      const data = JSON.parse(message);
      const client = this.clients.get(clientId);

      if (!client) return;

      switch (data.type) {
        case 'subscribe':
          // Subscribe to specific symbols
          if (Array.isArray(data.symbols)) {
            data.symbols.forEach(s => client.subscriptions.add(s.toUpperCase()));
            this.sendToClient(clientId, {
              type: 'subscribed',
              symbols: Array.from(client.subscriptions)
            });
          }
          break;

        case 'unsubscribe':
          // Unsubscribe from symbols
          if (Array.isArray(data.symbols)) {
            data.symbols.forEach(s => client.subscriptions.delete(s.toUpperCase()));
            this.sendToClient(clientId, {
              type: 'unsubscribed',
              symbols: data.symbols
            });
          }
          break;

        case 'authenticate':
          // Associate user ID with connection
          client.userId = data.userId;
          this.sendToClient(clientId, {
            type: 'authenticated',
            userId: data.userId
          });
          break;

        case 'ping':
          this.sendToClient(clientId, { type: 'pong', timestamp: Date.now() });
          break;

        case 'get_status':
          this.sendToClient(clientId, {
            type: 'status',
            connected: true,
            subscriptions: Array.from(client.subscriptions),
            connectedAt: client.connectedAt.toISOString()
          });
          break;

        default:
          console.log(`Unknown message type: ${data.type}`);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error.message);
      this.sendToClient(clientId, {
        type: 'error',
        message: 'Invalid message format'
      });
    }
  }

  /**
   * Send message to specific client
   */
  sendToClient(clientId, data) {
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(data));
    }
  }

  /**
   * Broadcast price update to subscribed clients
   */
  broadcastPriceUpdate(priceData) {
    const message = JSON.stringify({
      type: 'price_update',
      data: priceData,
      timestamp: new Date().toISOString()
    });

    this.clients.forEach((client, clientId) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        const shouldSend = client.subscriptions.has('*') || 
                          client.subscriptions.has(priceData.symbol);
        if (shouldSend) {
          client.ws.send(message);
        }
      }
    });
  }

  /**
   * Broadcast multiple price updates
   */
  broadcastPriceUpdates(pricesArray) {
    const message = JSON.stringify({
      type: 'price_updates',
      data: pricesArray,
      timestamp: new Date().toISOString()
    });

    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    });
  }

  /**
   * Send alert notification to specific user
   */
  sendAlert(userId, alert) {
    const message = JSON.stringify({
      type: 'alert_triggered',
      data: alert,
      timestamp: new Date().toISOString()
    });

    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN && 
          (client.userId === userId || !userId)) {
        client.ws.send(message);
      }
    });
  }

  /**
   * Broadcast announcement to all clients
   */
  broadcastAnnouncement(message, priority = 'normal') {
    const payload = JSON.stringify({
      type: 'announcement',
      message,
      priority,
      timestamp: new Date().toISOString()
    });

    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    });
  }

  /**
   * Broadcast market status change
   */
  broadcastMarketStatus(isOpen, message = null) {
    const payload = JSON.stringify({
      type: 'market_status',
      isOpen,
      message: message || (isOpen ? 'Market is now open' : 'Market is now closed'),
      timestamp: new Date().toISOString()
    });

    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    });
  }

  /**
   * Generate unique client ID
   */
  generateClientId() {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get server statistics
   */
  getStats() {
    const subscriptionCounts = {};
    this.clients.forEach((client) => {
      client.subscriptions.forEach((symbol) => {
        subscriptionCounts[symbol] = (subscriptionCounts[symbol] || 0) + 1;
      });
    });

    return {
      connectedClients: this.clients.size,
      subscriptionCounts,
      clients: Array.from(this.clients.entries()).map(([id, c]) => ({
        id,
        subscriptions: Array.from(c.subscriptions),
        connectedAt: c.connectedAt,
        userId: c.userId
      }))
    };
  }

  /**
   * Close all connections
   */
  close() {
    if (this.priceUpdateInterval) {
      clearInterval(this.priceUpdateInterval);
    }
    
    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.close(1000, 'Server shutting down');
      }
    });
    
    if (this.wss) {
      this.wss.close();
    }
    
    console.log('WebSocket server closed');
  }
}

// Export singleton instance
module.exports = new WebSocketService();
