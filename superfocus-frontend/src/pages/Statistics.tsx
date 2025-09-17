import { Container, Typography, Box } from '@mui/material';

const Statistics = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Progress Statistics
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Track your focus trends and productivity across different identities.
        </Typography>
        
        <Box sx={{ mt: 4, textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            📊 Coming Soon
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Detailed analytics, charts, and productivity insights
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default Statistics;