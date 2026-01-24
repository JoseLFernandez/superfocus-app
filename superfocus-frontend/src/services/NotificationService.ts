export type NotificationType = 
  | 'session_complete'
  | 'break_reminder'
  | 'session_start'
  | 'motivational'
  | 'interruption_warning';

export interface NotificationConfig {
  enabled: boolean;
  sound: boolean;
  desktop: boolean;
  title: string;
  message: string;
  icon?: string;
}

export interface ReminderSettings {
  breakReminders: NotificationConfig;
  sessionComplete: NotificationConfig;
  motivationalMessages: NotificationConfig;
  interruptionWarnings: NotificationConfig;
  reminderInterval: number; // minutes
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string;   // HH:MM format
  };
}

class NotificationService {
  private permission: NotificationPermission = 'default';
  private audio: HTMLAudioElement | null = null;

  constructor() {
    this.requestPermission();
    this.initAudio();
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support desktop notification');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.permission = 'granted';
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      return permission === 'granted';
    }

    return false;
  }

  private initAudio() {
    // Create a subtle notification sound
    this.audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2b3O/AcSEELYPQ89qLOQoaarnxqpsEBkxybJWUi5WFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2b3O/AcSEELYPQ89qLOQoaarnxqpsEBkxybJWUi5WFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2b3O/AcSEELYPQ89qLOQoaarnxqpsEBkxybJWUi5WFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2b3O/AcSEELYPQ89qLOQoaarnxqpsEBkxybJWUi5WFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBj2b3O/AcSEELYPQ89qLOQoaarnxqps=');
  }

  private isQuietHours(settings: ReminderSettings): boolean {
    if (!settings.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    return currentTime >= settings.quietHours.start && currentTime <= settings.quietHours.end;
  }

  async sendNotification(
    type: NotificationType,
    config: NotificationConfig,
    settings: ReminderSettings,
    customData?: { title?: string; message?: string; icon?: string }
  ): Promise<void> {
    // Check quiet hours
    if (this.isQuietHours(settings)) {
      console.log('Notification blocked: quiet hours active');
      return;
    }

    if (!config.enabled) return;

    const title = customData?.title || config.title;
    const message = customData?.message || config.message;
    const icon = customData?.icon || config.icon || '🧠';

    // Play sound if enabled
    if (config.sound && this.audio) {
      try {
        this.audio.currentTime = 0;
        await this.audio.play();
      } catch (error) {
        console.warn('Could not play notification sound:', error);
      }
    }

    // Show desktop notification if enabled and permission granted
    if (config.desktop && this.permission === 'granted') {
      const notification = new Notification(title, {
        body: message,
        icon: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><text y="20" font-size="20">${icon}</text></svg>`,
        badge: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><text y="20" font-size="20">${icon}</text></svg>`,
        tag: type,
        requireInteraction: type === 'session_complete' || type === 'interruption_warning',
        silent: false,
      });

      // Auto-close notification after 5 seconds for non-critical notifications
      if (type !== 'session_complete' && type !== 'interruption_warning') {
        setTimeout(() => notification.close(), 5000);
      }

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }

    // Show in-app notification as fallback
    this.showInAppNotification(type, title, message, icon);
  }

  private showInAppNotification(
    type: NotificationType,
    title: string,
    message: string,
    icon: string
  ) {
    // Create and show a temporary in-app notification
    const notificationEl = document.createElement('div');
    notificationEl.className = `notification notification-${type}`;
    notificationEl.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">${icon}</span>
        <div class="notification-text">
          <div class="notification-title">${title}</div>
          <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">×</button>
      </div>
    `;

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #1e293b;
        border: 1px solid #6366f1;
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
        z-index: 10000;
        max-width: 350px;
        animation: slideIn 0.3s ease-out;
      }
      
      .notification-content {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .notification-icon {
        font-size: 24px;
        flex-shrink: 0;
      }
      
      .notification-text {
        flex: 1;
        color: white;
      }
      
      .notification-title {
        font-weight: 600;
        margin-bottom: 4px;
      }
      
      .notification-message {
        font-size: 14px;
        opacity: 0.8;
      }
      
      .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 4px;
        opacity: 0.6;
        flex-shrink: 0;
      }
      
      .notification-close:hover {
        opacity: 1;
      }
      
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      .notification-session_complete {
        border-color: #10b981;
      }
      
      .notification-break_reminder {
        border-color: #f59e0b;
      }
      
      .notification-motivational {
        border-color: #8b5cf6;
      }
      
      .notification-interruption_warning {
        border-color: #ef4444;
      }
    `;

    document.head.appendChild(style);
    document.body.appendChild(notificationEl);

    // Handle close button
    const closeBtn = notificationEl.querySelector('.notification-close');
    closeBtn?.addEventListener('click', () => {
      notificationEl.remove();
      style.remove();
    });

    // Auto-remove after 5 seconds for non-critical notifications
    if (type !== 'session_complete' && type !== 'interruption_warning') {
      setTimeout(() => {
        if (notificationEl.parentNode) {
          notificationEl.remove();
          style.remove();
        }
      }, 5000);
    }
  }

  // Predefined notification templates
  static getDefaultSettings(): ReminderSettings {
    return {
      breakReminders: {
        enabled: true,
        sound: true,
        desktop: true,
        title: '⏰ Time for a Break',
        message: 'You\'ve been focusing for a while. Take a short break to recharge!'
      },
      sessionComplete: {
        enabled: true,
        sound: true,
        desktop: true,
        title: '🎉 Focus Session Complete!',
        message: 'Great job! You\'ve successfully completed your focus session.'
      },
      motivationalMessages: {
        enabled: true,
        sound: false,
        desktop: true,
        title: '💪 Stay Strong',
        message: 'You\'re doing great! Keep up the excellent focus.'
      },
      interruptionWarnings: {
        enabled: true,
        sound: true,
        desktop: true,
        title: '🚫 Stay Focused',
        message: 'Detected potential distraction. Remember your goal!'
      },
      reminderInterval: 25, // minutes
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
      }
    };
  }

  static getMotivationalMessages(): string[] {
    return [
      'The expert in anything was once a beginner.',
      'Focus is the bridge between where you are and where you want to be.',
      'Success is the sum of small efforts repeated day in and day out.',
      'The way to get started is to quit talking and begin doing.',
      'Your limitation—it\'s only your imagination.',
      'Dreams don\'t have expiration dates.',
      'Focus on being productive instead of busy.',
      'The secret of getting ahead is getting started.',
      'Don\'t watch the clock; do what it does. Keep going.',
      'The future depends on what you do today.'
    ];
  }
}

export default NotificationService;