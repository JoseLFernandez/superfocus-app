import { Container, Typography, Box } from '@mui/material';

const Identities = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Focus Identities
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Create and manage your personalized focus profiles for different types of work.
        </Typography>
        
        <Box sx={{ mt: 4, textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            🚧 Coming Soon
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Custom identity management with app blocking and playlist integration
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default Identities;