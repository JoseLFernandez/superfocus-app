import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import NotificationService from '../services/NotificationService';
import type { ReminderSettings, NotificationType, NotificationConfig } from '../services/NotificationService';
import axios from 'axios';

interface NotificationContextType {
  notificationService: NotificationService;
  settings: ReminderSettings;
  updateSettings: (newSettings: ReminderSettings) => Promise<void>;
  sendNotification: (
    type: NotificationType,
    customData?: { title?: string; message?: string; icon?: string }
  ) => Promise<void>;
  requestPermission: () => Promise<boolean>;
  isPermissionGranted: boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider = ({ children }: NotificationProviderProps) => {
  const [notificationService] = useState(() => new NotificationService());
  const [settings, setSettings] = useState<ReminderSettings>(NotificationService.getDefaultSettings());
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);

  useEffect(() => {
    loadSettings();
    checkPermission();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/notifications/settings');
      if (response.data) {
        const backendSettings = response.data;
        const convertedSettings: ReminderSettings = {
          breakReminders: {
            enabled: backendSettings.break_reminders_enabled,
            sound: backendSettings.break_reminders_sound,
            desktop: backendSettings.break_reminders_desktop,
            title: '⏰ Time for a Break',
            message: 'You\'ve been focusing for a while. Take a short break to recharge!'
          },
          sessionComplete: {
            enabled: backendSettings.session_complete_enabled,
            sound: backendSettings.session_complete_sound,
            desktop: backendSettings.session_complete_desktop,
            title: '🎉 Focus Session Complete!',
            message: 'Great job! You\'ve successfully completed your focus session.'
          },
          motivationalMessages: {
            enabled: backendSettings.motivational_enabled,
            sound: backendSettings.motivational_sound,
            desktop: backendSettings.motivational_desktop,
            title: '💪 Stay Strong',
            message: 'You\'re doing great! Keep up the excellent focus.'
          },
          interruptionWarnings: {
            enabled: backendSettings.interruption_warnings_enabled,
            sound: backendSettings.interruption_warnings_sound,
            desktop: backendSettings.interruption_warnings_desktop,
            title: '🚫 Stay Focused',
            message: 'Detected potential distraction. Remember your goal!'
          },
          reminderInterval: backendSettings.reminder_interval,
          quietHours: {
            enabled: backendSettings.quiet_hours_enabled,
            start: backendSettings.quiet_hours_start,
            end: backendSettings.quiet_hours_end
          }
        };
        setSettings(convertedSettings);
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    }
  };

  const checkPermission = async () => {
    const granted = await notificationService.requestPermission();
    setIsPermissionGranted(granted);
  };

  const updateSettings = async (newSettings: ReminderSettings) => {
    try {
      const backendSettings = {
        break_reminders_enabled: newSettings.breakReminders.enabled,
        break_reminders_sound: newSettings.breakReminders.sound,
        break_reminders_desktop: newSettings.breakReminders.desktop,
        session_complete_enabled: newSettings.sessionComplete.enabled,
        session_complete_sound: newSettings.sessionComplete.sound,
        session_complete_desktop: newSettings.sessionComplete.desktop,
        motivational_enabled: newSettings.motivationalMessages.enabled,
        motivational_sound: newSettings.motivationalMessages.sound,
        motivational_desktop: newSettings.motivationalMessages.desktop,
        interruption_warnings_enabled: newSettings.interruptionWarnings.enabled,
        interruption_warnings_sound: newSettings.interruptionWarnings.sound,
        interruption_warnings_desktop: newSettings.interruptionWarnings.desktop,
        reminder_interval: newSettings.reminderInterval,
        quiet_hours_enabled: newSettings.quietHours.enabled,
        quiet_hours_start: newSettings.quietHours.start,
        quiet_hours_end: newSettings.quietHours.end
      };

      await axios.put('http://localhost:3001/api/notifications/settings', backendSettings);
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      throw error;
    }
  };

  const sendNotification = async (
    type: NotificationType,
    customData?: { title?: string; message?: string; icon?: string }
  ) => {
    let config: NotificationConfig;
    
    switch (type) {
      case 'break_reminder':
        config = settings.breakReminders;
        break;
      case 'session_complete':
        config = settings.sessionComplete;
        break;
      case 'motivational':
        config = settings.motivationalMessages;
        break;
      case 'interruption_warning':
        config = settings.interruptionWarnings;
        break;
      default:
        config = settings.sessionComplete;
    }

    await notificationService.sendNotification(type, config, settings, customData);
  };

  const requestPermission = async () => {
    const granted = await notificationService.requestPermission();
    setIsPermissionGranted(granted);
    return granted;
  };

  return (
    <NotificationContext.Provider
      value={{
        notificationService,
        settings,
        updateSettings,
        sendNotification,
        requestPermission,
        isPermissionGranted
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};