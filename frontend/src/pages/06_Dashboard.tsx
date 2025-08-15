import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Avatar, 
  Button, 
  Divider,
  Chip,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Person as PersonIcon, 
  Home as HomeIcon, 
  Search as SearchIcon,
  Add as AddIcon,
  ListAlt as ListAltIcon,
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { supabase } from '../services/supabaseClient';
import { useNavigate, useLocation } from 'react-router-dom';

interface UserProfile {
  username: string;
  role: string;
  email: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // First, check the authentication status
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session Error:', sessionError);
          setError(sessionError.message);
          navigate('/login');
          return;
        }

        // If no active session, redirect to login
        if (!session) {
          console.warn('No active session');
          navigate('/login');
          return;
        }

        // Get the current user
        const { data: { user: authUser }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          console.error('User Fetch Error:', userError);
          setError(userError.message);
          navigate('/login');
          return;
        }

        if (!authUser) {
          console.warn('No authenticated user');
          navigate('/login');
          return;
        }

        // Fetch additional user metadata
        const userProfile: UserProfile = {
          username: authUser.user_metadata?.username || 'User',
          role: authUser.user_metadata?.role || 'buyer',
          email: authUser.email || ''
        };

        setUser(userProfile);
        setLoading(false);
      } catch (error) {
        console.error('Unexpected Error:', error);
        setError(error instanceof Error ? error.message : 'An unexpected error occurred');
        navigate('/login');
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout Error:', error);
      setError(error instanceof Error ? error.message : 'Logout failed');
    }
  };

  const handleCloseSnackbar = () => {
    setError(null);
  };

  if (loading) {
    return (
      <Container maxWidth="sm">
        <Box 
          display="flex" 
          justifyContent="center" 
          alignItems="center" 
          height="100vh"
        >
          <Typography variant="h6">Loading...</Typography>
        </Box>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="sm">
        <Snackbar 
          open={!!error} 
          autoHideDuration={6000} 
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity="error" 
            sx={{ width: '100%' }}
          >
            {error || 'Authentication failed'}
          </Alert>
        </Snackbar>
        <Box 
          display="flex" 
          justifyContent="center" 
          alignItems="center" 
          height="100vh" 
          flexDirection="column"
        >
          <Typography variant="h6" color="error">
            Unable to load user profile
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            sx={{ mt: 2 }}
            onClick={() => navigate('/login')}
          >
            Return to Login
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Box sx={{ my: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box 
                  display="flex" 
                  flexDirection="column" 
                  alignItems="center"
                >
                  <Avatar 
                    sx={{ 
                      width: 80, 
                      height: 80, 
                      mb: 2,
                      bgcolor: 'primary.main' 
                    }}
                  >
                    <PersonIcon fontSize="large" />
                  </Avatar>
                  <Typography variant="h5">
                    Welcome, {user.username}!
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary">
                    {user.email}
                  </Typography>
                  <Chip 
                    label={user.role === 'buyer' ? 'Buyer/Renter' : 'Seller/Landlord'} 
                    color={user.role === 'buyer' ? 'primary' : 'secondary'}
                    sx={{ mt: 1 }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Common Actions for All Users */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <HomeIcon sx={{ mr: 2 }} />
                  <Typography variant="h6">Property Search</Typography>
                </Box>
                <Button 
                  variant="contained" 
                  fullWidth 
                  startIcon={<SearchIcon />}
                  onClick={() => navigate('/properties')}
                >
                  Find Properties
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Typography variant="h6">Account</Typography>
                </Box>
                <Button 
                  variant="outlined" 
                  color="error" 
                  fullWidth 
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Seller/Landlord Specific Actions */}
          {user.role !== 'buyer' && (
            <>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <AddIcon sx={{ mr: 2 }} />
                      <Typography variant="h6">List Property</Typography>
                    </Box>
                    <Button 
                      variant="contained" 
                      color="secondary"
                      fullWidth 
                      onClick={() => navigate('/list-property')}
                    >
                      Add New Listing
                    </Button>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <ListAltIcon sx={{ mr: 2 }} />
                      <Typography variant="h6">My Listings</Typography>
                    </Box>
                    <Button 
                      variant="outlined" 
                      fullWidth 
                      onClick={() => navigate('/my-listings')}
                    >
                      Manage Properties
                    </Button>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <AnalyticsIcon sx={{ mr: 2 }} />
                      <Typography variant="h6">Performance</Typography>
                    </Box>
                    <Button 
                      variant="outlined" 
                      color="info"
                      fullWidth 
                      onClick={() => navigate('/property-analytics')}
                    >
                      View Analytics
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    </Container>
  );
};

export default Dashboard;
