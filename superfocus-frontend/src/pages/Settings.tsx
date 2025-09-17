import { Container, Typography, Box } from '@mui/material';

const Settings = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure your Superfocus experience and integrations.
        </Typography>
        
        <Box sx={{ mt: 4, textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            ⚙️ Coming Soon
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Music integrations, notification settings, and app preferences
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default Settings;