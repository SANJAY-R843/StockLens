import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for WebSocket connection to StockLens real-time server
 */
const useWebSocket = (url = null) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [priceUpdates, setPriceUpdates] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [connectionError, setConnectionError] = useState(null);
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 10;

  // Determine WebSocket URL
  const wsUrl = url || `ws://${window.location.hostname}:5000/ws`;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      console.log('🔌 Connecting to WebSocket:', wsUrl);
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('🟢 WebSocket connected');
        setIsConnected(true);
        setConnectionError(null);
        reconnectAttempts.current = 0;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);

          switch (data.type) {
            case 'connected':
              console.log('✅ Server acknowledged connection:', data.clientId);
              break;

            case 'price_update':
              setPriceUpdates(prev => ({
                ...prev,
                [data.data.symbol]: {
                  ...data.data,
                  receivedAt: new Date()
                }
              }));
              break;

            case 'price_updates':
              setPriceUpdates(prev => {
                const updates = { ...prev };
                data.data.forEach(update => {
                  updates[update.symbol] = {
                    ...update,
                    receivedAt: new Date()
                  };
                });
                return updates;
              });
              break;

            case 'alert_triggered':
              setAlerts(prev => [data.data, ...prev.slice(0, 49)]); // Keep last 50
              
              // Show browser notification if permitted
              showBrowserNotification(data.data);
              break;

            case 'announcement':
              setAnnouncements(prev => [{
                message: data.message,
                priority: data.priority,
                timestamp: data.timestamp
              }, ...prev.slice(0, 9)]); // Keep last 10
              break;

            case 'market_status':
              console.log('📊 Market status:', data.isOpen ? 'OPEN' : 'CLOSED');
              break;

            case 'pong':
              // Heartbeat response
              break;

            case 'subscribed':
            case 'unsubscribed':
              console.log(`📡 ${data.type}:`, data.symbols);
              break;

            case 'error':
              console.error('WebSocket error:', data.message);
              setConnectionError(data.message);
              break;

            default:
              console.log('Unknown message type:', data.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('🔴 WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);

        // Attempt to reconnect with exponential backoff
        if (reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current + 1}/${maxReconnectAttempts})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++;
            connect();
          }, delay);
        } else {
          setConnectionError('Max reconnection attempts reached');
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionError('Connection error');
      };
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      setConnectionError(error.message);
    }
  }, [wsUrl]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnecting');
    }
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, []);

  const subscribe = useCallback((symbols) => {
    return sendMessage({
      type: 'subscribe',
      symbols: Array.isArray(symbols) ? symbols : [symbols]
    });
  }, [sendMessage]);

  const unsubscribe = useCallback((symbols) => {
    return sendMessage({
      type: 'unsubscribe',
      symbols: Array.isArray(symbols) ? symbols : [symbols]
    });
  }, [sendMessage]);

  const ping = useCallback(() => {
    return sendMessage({ type: 'ping' });
  }, [sendMessage]);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const clearAnnouncements = useCallback(() => {
    setAnnouncements([]);
  }, []);

  // Show browser notification
  const showBrowserNotification = (alert) => {
    if (Notification.permission === 'granted') {
      new Notification(`🚨 Price Alert: ${alert.symbol}`, {
        body: alert.message || `Price ${alert.condition} $${alert.targetPrice}`,
        icon: '/logo192.png',
        tag: alert.alertId,
        requireInteraction: true
      });
    }
  };

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        console.log('Notification permission:', permission);
      });
    }
  }, []);

  // Connect on mount
  useEffect(() => {
    connect();
    
    // Set up heartbeat
    const heartbeatInterval = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        ping();
      }
    }, 30000);

    return () => {
      clearInterval(heartbeatInterval);
      disconnect();
    };
  }, [connect, disconnect, ping]);

  return {
    isConnected,
    connectionError,
    lastMessage,
    priceUpdates,
    alerts,
    announcements,
    subscribe,
    unsubscribe,
    sendMessage,
    disconnect,
    reconnect: connect,
    clearAlerts,
    clearAnnouncements
  };
};

export default useWebSocket;
