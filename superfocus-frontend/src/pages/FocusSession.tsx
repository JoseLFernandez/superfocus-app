import { useState, useEffect } from 'react';
import { 
  Container, 
  Paper, 
  Typography, 
  Button, 
  Box, 
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Alert
} from '@mui/material';
import { 
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Settings as SettingsIcon 
} from '@mui/icons-material';

interface FocusSession {
  duration: number;
  timerType: 'pomodoro' | 'custom' | 'unlimited';
  identity: string;
}

const FocusSession = () => {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [totalTime, setTotalTime] = useState(25 * 60);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionSettings, setSessionSettings] = useState<FocusSession>({
    duration: 25,
    timerType: 'pomodoro',
    identity: 'Deep Work'
  });

  useEffect(() => {
    let interval: number | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Handle session completion
      alert('🎉 Focus session completed! Great work!');
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    return ((totalTime - timeLeft) / totalTime) * 100;
  };

  const handleStart = () => {
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleStop = () => {
    setIsActive(false);
    setTimeLeft(totalTime);
  };

  const handleSettingsChange = () => {
    const newTime = sessionSettings.duration * 60;
    setTimeLeft(newTime);
    setTotalTime(newTime);
    setShowSettings(false);
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Focus Session
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Current Identity: {sessionSettings.identity}
        </Typography>

        <Paper sx={{ p: 6, mt: 4, position: 'relative' }}>
          {/* Timer Display */}
          <Box sx={{ position: 'relative', display: 'inline-flex', mb: 4 }}>
            <CircularProgress
              variant="determinate"
              value={getProgress()}
              size={200}
              thickness={4}
              sx={{
                color: isActive ? 'primary.main' : 'grey.300',
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                },
              }}
            />
            <Box
              sx={{
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
              }}
            >
              <Typography variant="h2" component="div" color="text.primary">
                {formatTime(timeLeft)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {sessionSettings.timerType.toUpperCase()}
              </Typography>
            </Box>
          </Box>

          {/* Control Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 3 }}>
            {!isActive ? (
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayIcon />}
                onClick={handleStart}
                sx={{ minWidth: 120 }}
              >
                Start
              </Button>
            ) : (
              <Button
                variant="outlined"
                size="large"
                startIcon={<PauseIcon />}
                onClick={handlePause}
                sx={{ minWidth: 120 }}
              >
                Pause
              </Button>
            )}
            <Button
              variant="outlined"
              size="large"
              startIcon={<StopIcon />}
              onClick={handleStop}
              sx={{ minWidth: 120 }}
            >
              Stop
            </Button>
            <IconButton
              onClick={() => setShowSettings(true)}
              sx={{ ml: 1 }}
            >
              <SettingsIcon />
            </IconButton>
          </Box>

          {/* Session Info */}
          {isActive && (
            <Alert severity="info" sx={{ mt: 2 }}>
              🔒 App blocking is active. Stay focused!
            </Alert>
          )}
        </Paper>

        {/* Settings Dialog */}
        <Dialog open={showSettings} onClose={() => setShowSettings(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Session Settings</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
              <FormControl fullWidth>
                <InputLabel>Timer Type</InputLabel>
                <Select
                  value={sessionSettings.timerType}
                  onChange={(e) => setSessionSettings({
                    ...sessionSettings,
                    timerType: e.target.value as any
                  })}
                >
                  <MenuItem value="pomodoro">Pomodoro (25 min)</MenuItem>
                  <MenuItem value="custom">Custom Duration</MenuItem>
                  <MenuItem value="unlimited">Unlimited</MenuItem>
                </Select>
              </FormControl>

              {sessionSettings.timerType === 'custom' && (
                <TextField
                  label="Duration (minutes)"
                  type="number"
                  value={sessionSettings.duration}
                  onChange={(e) => setSessionSettings({
                    ...sessionSettings,
                    duration: parseInt(e.target.value) || 25
                  })}
                  fullWidth
                />
              )}

              <FormControl fullWidth>
                <InputLabel>Focus Identity</InputLabel>
                <Select
                  value={sessionSettings.identity}
                  onChange={(e) => setSessionSettings({
                    ...sessionSettings,
                    identity: e.target.value
                  })}
                >
                  <MenuItem value="Deep Work">Deep Work</MenuItem>
                  <MenuItem value="Study Session">Study Session</MenuItem>
                  <MenuItem value="Creative Work">Creative Work</MenuItem>
                  <MenuItem value="Planning">Planning</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowSettings(false)}>Cancel</Button>
            <Button onClick={handleSettingsChange} variant="contained">
              Apply Settings
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default FocusSession;