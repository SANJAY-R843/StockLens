/**
 * Price Alert Service
 * Monitors stock prices and triggers notifications when conditions are met
 */

class AlertService {
  constructor() {
    this.alerts = new Map(); // alertId -> alert
    this.userAlerts = new Map(); // userId -> alertIds[]
    this.websocketService = null;
  }

  /**
   * Set WebSocket service for sending notifications
   */
  setWebSocketService(wsService) {
    this.websocketService = wsService;
  }

  /**
   * Create a new price alert
   */
  createAlert(userId, { symbol, condition, targetPrice, notifyVia = ['app'] }) {
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const alert = {
      id: alertId,
      userId,
      symbol: symbol.toUpperCase(),
      condition, // 'above', 'below', 'crosses'
      targetPrice: parseFloat(targetPrice),
      notifyVia, // ['app', 'email', 'sms', 'push']
      triggered: false,
      triggeredAt: null,
      triggeredPrice: null,
      createdAt: new Date(),
      lastCheckedPrice: null
    };

    this.alerts.set(alertId, alert);

    // Add to user's alerts
    if (!this.userAlerts.has(userId)) {
      this.userAlerts.set(userId, []);
    }
    this.userAlerts.get(userId).push(alertId);

    console.log(`🔔 Alert created: ${symbol} ${condition} $${targetPrice} for user ${userId}`);
    return alert;
  }

  /**
   * Check all alerts against current prices
   */
  checkAlerts(currentPrices) {
    const triggeredAlerts = [];

    this.alerts.forEach((alert, alertId) => {
      if (alert.triggered) return;

      const currentPrice = currentPrices[alert.symbol];
      if (!currentPrice) return;

      let shouldTrigger = false;
      const prevPrice = alert.lastCheckedPrice;

      switch (alert.condition) {
        case 'above':
          shouldTrigger = currentPrice >= alert.targetPrice;
          break;
          
        case 'below':
          shouldTrigger = currentPrice <= alert.targetPrice;
          break;
          
        case 'crosses':
          // Triggered when price crosses the target in either direction
          if (prevPrice !== null) {
            const crossedUp = prevPrice < alert.targetPrice && currentPrice >= alert.targetPrice;
            const crossedDown = prevPrice > alert.targetPrice && currentPrice <= alert.targetPrice;
            shouldTrigger = crossedUp || crossedDown;
          }
          break;
          
        case 'percent_change':
          // Triggered when price changes by a certain percentage
          if (prevPrice !== null) {
            const percentChange = Math.abs((currentPrice - prevPrice) / prevPrice) * 100;
            shouldTrigger = percentChange >= alert.targetPrice;
          }
          break;
      }

      // Update last checked price
      alert.lastCheckedPrice = currentPrice;

      if (shouldTrigger) {
        alert.triggered = true;
        alert.triggeredAt = new Date();
        alert.triggeredPrice = currentPrice;
        triggeredAlerts.push(alert);
        this.notifyUser(alert);
      }
    });

    return triggeredAlerts;
  }

  /**
   * Notify user when alert triggers
   */
  notifyUser(alert) {
    const notification = {
      alertId: alert.id,
      symbol: alert.symbol,
      condition: alert.condition,
      targetPrice: alert.targetPrice,
      triggeredPrice: alert.triggeredPrice,
      message: this.formatAlertMessage(alert),
      timestamp: alert.triggeredAt.toISOString()
    };

    console.log(`
    🚨 ALERT TRIGGERED!
    ═══════════════════════════════════════
    Symbol: ${alert.symbol}
    Condition: Price ${alert.condition} $${alert.targetPrice}
    Current Price: $${alert.triggeredPrice.toFixed(2)}
    User: ${alert.userId}
    Time: ${alert.triggeredAt.toISOString()}
    ═══════════════════════════════════════
    `);

    // Send via WebSocket if available
    if (this.websocketService && alert.notifyVia.includes('app')) {
      this.websocketService.sendAlert(alert.userId, notification);
    }

    // TODO: Implement other notification channels
    if (alert.notifyVia.includes('email')) {
      this.sendEmail(alert, notification);
    }
    if (alert.notifyVia.includes('sms')) {
      this.sendSMS(alert, notification);
    }
    if (alert.notifyVia.includes('push')) {
      this.sendPushNotification(alert, notification);
    }

    return notification;
  }

  /**
   * Format alert message
   */
  formatAlertMessage(alert) {
    const direction = alert.triggeredPrice > alert.targetPrice ? 'above' : 'below';
    return `${alert.symbol} has moved ${direction} $${alert.targetPrice}! Current price: $${alert.triggeredPrice.toFixed(2)}`;
  }

  /**
   * Send email notification (placeholder)
   */
  sendEmail(alert, notification) {
    console.log(`📧 Would send email to user ${alert.userId}: ${notification.message}`);
    // TODO: Implement email sending with nodemailer
  }

  /**
   * Send SMS notification (placeholder)
   */
  sendSMS(alert, notification) {
    console.log(`📱 Would send SMS to user ${alert.userId}: ${notification.message}`);
    // TODO: Implement SMS sending with Twilio
  }

  /**
   * Send push notification (placeholder)
   */
  sendPushNotification(alert, notification) {
    console.log(`📲 Would send push notification to user ${alert.userId}: ${notification.message}`);
    // TODO: Implement push notifications with Firebase
  }

  /**
   * Get all alerts for a user
   */
  getUserAlerts(userId, includeTriggered = true) {
    const alertIds = this.userAlerts.get(userId) || [];
    const alerts = alertIds
      .map(id => this.alerts.get(id))
      .filter(alert => alert && (includeTriggered || !alert.triggered));
    
    return alerts;
  }

  /**
   * Get active (untriggered) alerts for a user
   */
  getActiveAlerts(userId) {
    return this.getUserAlerts(userId, false);
  }

  /**
   * Get alert by ID
   */
  getAlert(alertId) {
    return this.alerts.get(alertId);
  }

  /**
   * Update an alert
   */
  updateAlert(alertId, updates) {
    const alert = this.alerts.get(alertId);
    if (!alert) return null;

    const allowedUpdates = ['targetPrice', 'condition', 'notifyVia'];
    allowedUpdates.forEach(key => {
      if (updates[key] !== undefined) {
        alert[key] = updates[key];
      }
    });

    // Reset triggered state if price target changed
    if (updates.targetPrice !== undefined) {
      alert.triggered = false;
      alert.triggeredAt = null;
      alert.triggeredPrice = null;
    }

    return alert;
  }

  /**
   * Delete an alert
   */
  deleteAlert(alertId, userId = null) {
    const alert = this.alerts.get(alertId);
    if (!alert) return false;

    // Verify ownership if userId provided
    if (userId && alert.userId !== userId) {
      return false;
    }

    // Remove from alerts map
    this.alerts.delete(alertId);

    // Remove from user's alerts
    const userAlertIds = this.userAlerts.get(alert.userId);
    if (userAlertIds) {
      const index = userAlertIds.indexOf(alertId);
      if (index !== -1) {
        userAlertIds.splice(index, 1);
      }
    }

    console.log(`🔕 Alert deleted: ${alertId}`);
    return true;
  }

  /**
   * Delete all alerts for a user
   */
  deleteUserAlerts(userId) {
    const alertIds = this.userAlerts.get(userId) || [];
    alertIds.forEach(id => this.alerts.delete(id));
    this.userAlerts.delete(userId);
    console.log(`🔕 All alerts deleted for user ${userId}`);
    return alertIds.length;
  }

  /**
   * Get statistics
   */
  getStats() {
    let totalAlerts = 0;
    let activeAlerts = 0;
    let triggeredAlerts = 0;

    this.alerts.forEach(alert => {
      totalAlerts++;
      if (alert.triggered) {
        triggeredAlerts++;
      } else {
        activeAlerts++;
      }
    });

    return {
      totalAlerts,
      activeAlerts,
      triggeredAlerts,
      totalUsers: this.userAlerts.size
    };
  }
}

// Export singleton instance
module.exports = new AlertService();
