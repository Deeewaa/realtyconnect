import React from 'react';
import { 
  Container, 
  Typography, 
  Button, 
  Box, 
  ThemeProvider, 
  createTheme 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// Create a dark theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#121212',
    },
    primary: {
      main: '#1877F2', // Facebook blue
    },
  },
});

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ThemeProvider theme={darkTheme}>
      <Container 
        maxWidth="sm"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          textAlign: 'center',
          backgroundColor: 'background.default',
        }}
      >
        <ErrorOutlineIcon 
          sx={{ 
            fontSize: 100, 
            color: 'primary.main',
            mb: 2 
          }} 
        />
        <Typography 
          variant="h4" 
          gutterBottom 
          sx={{ fontWeight: 'bold', color: 'white' }}
        >
          Page Not Found
        </Typography>
        <Typography 
          variant="body1" 
          paragraph 
          sx={{ color: 'text.secondary', mb: 3 }}
        >
          Oops! The page you're looking for doesn't exist or has been moved.
        </Typography>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/')}
          sx={{ 
            textTransform: 'none',
            px: 4,
            py: 1.5,
            borderRadius: 2 
          }}
        >
          Go to Home
        </Button>
      </Container>
    </ThemeProvider>
  );
};

export default NotFound;
