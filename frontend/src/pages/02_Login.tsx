import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  TextField, 
  Button, 
  Box, 
  Paper, 
  Link, 
  Avatar,
  Alert,
  Snackbar,
  Divider,
  IconButton
} from '@mui/material';
import { LockOutlined as LockOutlinedIcon } from '@mui/icons-material';
import FacebookIcon from '@mui/icons-material/Facebook';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { signInWithRetry, checkNetworkConnectivity } from '../services/supabaseClient';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    // Check network connectivity before attempting login
    if (!checkNetworkConnectivity()) {
      setError('Network connection is unavailable. Please check your internet connection.');
      return;
    }

    try {
      console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
      console.log('Network Status:', navigator.onLine);

      const credentials = {
        email,
        password,
      };

      const { data, error } = await signInWithRetry(credentials);

      if (error) {
        console.error('Supabase Auth Error:', error);
        setError(error.message || 'Login failed');
        return;
      }

      // Successful login
      console.log('Login successful:', data);
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login Catch Block Error:', err);
      setError(err.message || 'An unexpected error occurred');
    }
  };

  const handleCloseSnackbar = () => {
    setError(null);
  };

  const handleFacebookLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          scopes: 'public_profile,email',
          redirectTo: import.meta.env.VITE_CLIENT_URL
        }
      });

      if (error) {
        console.error('Facebook Login Error:', error);
        setError(error.message);
      }
    } catch (err) {
      console.error('Facebook Login Catch Error:', err);
      setError('Facebook login failed');
    }
  };

  return (
    <Container component="main" maxWidth="xs">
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

      <Paper 
        elevation={3} 
        sx={{ 
          marginTop: 8, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          p: 4 
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign in
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            Sign In
          </Button>

          <Divider sx={{ width: '100%', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Button
            fullWidth
            variant="outlined"
            color="primary"
            startIcon={<FacebookIcon />}
            sx={{ mb: 2 }}
            onClick={handleFacebookLogin}
          >
            Sign in with Facebook
          </Button>

          <Box display="flex" justifyContent="space-between">
            <Link component={RouterLink} to="#" variant="body2">
              Forgot password?
            </Link>
            <Link component={RouterLink} to="/register" variant="body2">
              {"Don't have an account? Sign Up"}
            </Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;
