import { useState, useEffect } from 'react';
import { 
  Container, 
  Paper, 
  Typography, 
  Button, 
  Box, 
  Card, 
  CardContent,
  LinearProgress 
} from '@mui/material';
import { useNotifications } from '../contexts/NotificationContext';
import NotificationPermissionDialog from '../components/NotificationPermissionDialog';
import { 
  PlayArrow as PlayIcon,
  Psychology as BrainIcon,
  AccessTime as TimeIcon 
} from '@mui/icons-material';

const Dashboard = () => {
  const { requestPermission, isPermissionGranted } = useNotifications();
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  
  useEffect(() => {
    // Show permission dialog after 2 seconds if not granted
    if (!isPermissionGranted) {
      const timer = setTimeout(() => {
        setShowPermissionDialog(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isPermissionGranted]);

  // Mock data - in real app this would come from API
  const recentSessions = [
    { id: 1, identity: 'Deep Work', duration: 45, completed: true },
    { id: 2, identity: 'Study Session', duration: 25, completed: true },
    { id: 3, identity: 'Creative Work', duration: 60, completed: false },
  ];

  const todayStats = {
    totalMinutes: 120,
    sessionsCompleted: 3,
    currentStreak: 5,
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back! Ready to focus?
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Let's make today productive with deep, intentional work.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        {/* Quick Start Section */}
        <Box sx={{ flex: 2 }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              Quick Start Focus Session
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayIcon />}
                sx={{ minWidth: 160 }}
              >
                Start 25min Pomodoro
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<BrainIcon />}
                sx={{ minWidth: 160 }}
              >
                Deep Work (60min)
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<TimeIcon />}
                sx={{ minWidth: 160 }}
              >
                Custom Timer
              </Button>
            </Box>
          </Paper>

          {/* Recent Sessions */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Sessions
            </Typography>
            {recentSessions.map((session) => (
              <Box
                key={session.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderBottom: 'none' },
                }}
              >
                <Box>
                  <Typography variant="body1">{session.identity}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {session.duration} minutes
                  </Typography>
                </Box>
                <Box
                  sx={{
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    backgroundColor: session.completed ? 'success.main' : 'warning.main',
                    color: 'white',
                  }}
                >
                  <Typography variant="caption">
                    {session.completed ? 'Completed' : 'Interrupted'}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Paper>
        </Box>

        {/* Stats Sidebar */}
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Today's Progress */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Today's Progress
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Focus Time</Typography>
                    <Typography variant="body2">{todayStats.totalMinutes} min</Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(todayStats.totalMinutes / 240) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Goal: 4 hours daily
                </Typography>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Stats
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Sessions Today</Typography>
                    <Typography variant="h6" color="primary">
                      {todayStats.sessionsCompleted}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Current Streak</Typography>
                    <Typography variant="h6" color="secondary">
                      {todayStats.currentStreak} days
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">This Week</Typography>
                    <Typography variant="h6" color="success.main">
                      12.5 hrs
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Motivation Card */}
            <Card sx={{ background: 'linear-gradient(45deg, #6366f1 30%, #8b5cf6 90%)' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: 'white' }}>
                  💡 Focus Tip
                </Typography>
                <Typography variant="body2" sx={{ color: 'white', opacity: 0.9 }}>
                  "The successful warrior is the average person with laser-like focus."
                </Typography>
                <Typography variant="caption" sx={{ color: 'white', opacity: 0.7 }}>
                  - Bruce Lee
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>

      {/* Notification Permission Dialog */}
      <NotificationPermissionDialog
        open={showPermissionDialog}
        onClose={() => setShowPermissionDialog(false)}
        onRequestPermission={requestPermission}
      />
    </Container>
  );
};

export default Dashboard;