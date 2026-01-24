import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  VolumeUp as SoundIcon,
  Computer as DesktopIcon
} from '@mui/icons-material';

interface NotificationPermissionDialogProps {
  open: boolean;
  onClose: () => void;
  onRequestPermission: () => Promise<boolean>;
}

const NotificationPermissionDialog = ({
  open,
  onClose,
  onRequestPermission
}: NotificationPermissionDialogProps) => {
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequest = async () => {
    setIsRequesting(true);
    try {
      const granted = await onRequestPermission();
      if (granted) {
        onClose();
      }
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <NotificationsIcon color="primary" />
        Enable Notifications
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" paragraph>
          Superfocus can send you helpful notifications to enhance your focus sessions:
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <DesktopIcon color="primary" />
            <Box>
              <Typography variant="subtitle2">Session Completion</Typography>
              <Typography variant="body2" color="text.secondary">
                Get notified when your focus sessions are complete
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SoundIcon color="primary" />
            <Box>
              <Typography variant="subtitle2">Break Reminders</Typography>
              <Typography variant="body2" color="text.secondary">
                Gentle reminders to take breaks during long sessions
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ fontSize: 24 }}>💪</Typography>
            <Box>
              <Typography variant="subtitle2">Motivational Messages</Typography>
              <Typography variant="body2" color="text.secondary">
                Encouraging messages to keep you motivated and focused
              </Typography>
            </Box>
          </Box>
        </Box>

        <Alert severity="info" sx={{ mb: 2 }}>
          You can always change these settings later in the Settings page.
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Maybe Later
        </Button>
        <Button 
          onClick={handleRequest} 
          variant="contained"
          disabled={isRequesting}
        >
          {isRequesting ? 'Requesting...' : 'Enable Notifications'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NotificationPermissionDialog;