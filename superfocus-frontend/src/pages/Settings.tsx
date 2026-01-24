import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Switch,
  FormControlLabel,
  FormGroup,
  Divider,
  TextField,
  Button,
  Alert,
  Snackbar,

  Chip,
  Card,
  CardContent,
  CardHeader
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  VolumeUp as SoundIcon,
  Computer as DesktopIcon,
  Schedule as ScheduleIcon,
  Bedtime as QuietIcon
} from '@mui/icons-material';
import { useNotifications } from '../contexts/NotificationContext';
import type { ReminderSettings } from '../services/NotificationService';

const Settings = () => {
  const { settings, updateSettings, requestPermission, isPermissionGranted, sendNotification } = useNotifications();
  const [localSettings, setLocalSettings] = useState<ReminderSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSettingChange = (category: keyof ReminderSettings, field: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [category]: typeof prev[category] === 'object' && prev[category] !== null
        ? { ...prev[category] as any, [field]: value }
        : value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError('');
    
    try {
      await updateSettings(localSettings);
      setSaveSuccess(true);
    } catch (error) {
      setSaveError('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestNotification = async () => {
    await sendNotification('motivational', {
      title: '🧪 Test Notification',
      message: 'This is a test notification to verify your settings are working!'
    });
  };

  const NotificationSection = ({ 
    title, 
    icon, 
    config, 
    onConfigChange 
  }: { 
    title: string; 
    icon: React.ReactNode; 
    config: any; 
    onConfigChange: (field: string, value: any) => void;
  }) => (
    <Card sx={{ mb: 2 }}>
      <CardHeader 
        avatar={icon}
        title={title}
        titleTypographyProps={{ variant: 'h6' }}
      />
      <CardContent>
        <FormGroup>
          <FormControlLabel
            control={
              <Switch 
                checked={config.enabled} 
                onChange={(e) => onConfigChange('enabled', e.target.checked)}
              />
            }
            label="Enable notifications"
          />
          {config.enabled && (
            <>
              <FormControlLabel
                control={
                  <Switch 
                    checked={config.sound} 
                    onChange={(e) => onConfigChange('sound', e.target.checked)}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SoundIcon fontSize="small" />
                    Play sound
                  </Box>
                }
              />
              <FormControlLabel
                control={
                  <Switch 
                    checked={config.desktop} 
                    onChange={(e) => onConfigChange('desktop', e.target.checked)}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DesktopIcon fontSize="small" />
                    Desktop notification
                  </Box>
                }
              />
            </>
          )}
        </FormGroup>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Configure your notifications and reminder preferences.
        </Typography>

        {!isPermissionGranted && (
          <Alert 
            severity="warning" 
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={requestPermission}>
                Enable
              </Button>
            }
          >
            Desktop notifications are disabled. Click "Enable" to receive notifications.
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Notification Settings */}
          <Box sx={{ flex: 2 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NotificationsIcon />
                Notification Settings
              </Typography>

              <NotificationSection
                title="Session Complete"
                icon={<NotificationsIcon color="success" />}
                config={localSettings.sessionComplete}
                onConfigChange={(field, value) => handleSettingChange('sessionComplete', field, value)}
              />

              <NotificationSection
                title="Break Reminders"
                icon={<ScheduleIcon color="warning" />}
                config={localSettings.breakReminders}
                onConfigChange={(field, value) => handleSettingChange('breakReminders', field, value)}
              />

              <NotificationSection
                title="Motivational Messages"
                icon={<Typography sx={{ fontSize: 24 }}>💪</Typography>}
                config={localSettings.motivationalMessages}
                onConfigChange={(field, value) => handleSettingChange('motivationalMessages', field, value)}
              />

              <NotificationSection
                title="Interruption Warnings"
                icon={<Typography sx={{ fontSize: 24 }}>🚫</Typography>}
                config={localSettings.interruptionWarnings}
                onConfigChange={(field, value) => handleSettingChange('interruptionWarnings', field, value)}
              />

              <Divider sx={{ my: 3 }} />

              {/* Reminder Interval */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Reminder Frequency
                </Typography>
                <TextField
                  label="Break reminder interval (minutes)"
                  type="number"
                  value={localSettings.reminderInterval}
                  onChange={(e) => handleSettingChange('reminderInterval', '', parseInt(e.target.value) || 25)}
                  inputProps={{ min: 5, max: 120 }}
                  sx={{ width: 200 }}
                />
              </Box>

              {/* Quiet Hours */}
              <Box>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <QuietIcon />
                  Quiet Hours
                </Typography>
                <FormControlLabel
                  control={
                    <Switch 
                      checked={localSettings.quietHours.enabled} 
                      onChange={(e) => handleSettingChange('quietHours', 'enabled', e.target.checked)}
                    />
                  }
                  label="Enable quiet hours (no notifications)"
                />
                {localSettings.quietHours.enabled && (
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <TextField
                      label="Start time"
                      type="time"
                      value={localSettings.quietHours.start}
                      onChange={(e) => handleSettingChange('quietHours', 'start', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                      label="End time"
                      type="time"
                      value={localSettings.quietHours.end}
                      onChange={(e) => handleSettingChange('quietHours', 'end', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>

          {/* Quick Actions */}
          <Box sx={{ flex: 1 }}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button 
                  variant="outlined" 
                  onClick={handleTestNotification}
                  disabled={!isPermissionGranted}
                >
                  Test Notification
                </Button>
                <Button 
                  variant="contained" 
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </Button>
              </Box>
            </Paper>

            {/* Status Info */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Status
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip 
                  label={`Desktop: ${isPermissionGranted ? 'Enabled' : 'Disabled'}`}
                  color={isPermissionGranted ? 'success' : 'error'}
                  size="small"
                />
                <Chip 
                  label={`Quiet Hours: ${localSettings.quietHours.enabled ? 'Active' : 'Inactive'}`}
                  color={localSettings.quietHours.enabled ? 'warning' : 'default'}
                  size="small"
                />
                <Chip 
                  label={`Break Reminders: ${localSettings.reminderInterval}min`}
                  color="info"
                  size="small"
                />
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* Success/Error Snackbars */}
        <Snackbar
          open={saveSuccess}
          autoHideDuration={3000}
          onClose={() => setSaveSuccess(false)}
        >
          <Alert severity="success" onClose={() => setSaveSuccess(false)}>
            Settings saved successfully!
          </Alert>
        </Snackbar>

        <Snackbar
          open={!!saveError}
          autoHideDuration={6000}
          onClose={() => setSaveError('')}
        >
          <Alert severity="error" onClose={() => setSaveError('')}>
            {saveError}
          </Alert>
        </Snackbar>
      </Box>
    </Container>
  );
};

export default Settings;