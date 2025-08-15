import React, { useEffect, useState } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  CircularProgress, 
  Alert 
} from '@mui/material';
import { supabase } from '../services/supabaseClient';
import { useLocation, useNavigate } from 'react-router-dom';

const VerifyEmail: React.FC = () => {
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const searchParams = new URLSearchParams(location.search);
        const token = searchParams.get('token');
        const type = searchParams.get('type');

        if (type === 'email_change') {
          const { error } = await supabase.auth.updateUser({ email: token });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.verifyOtp({ 
            type: 'email', 
            token: token || '' 
          });
          if (error) throw error;
        }

        setVerificationStatus('success');
        setTimeout(() => navigate('/login'), 3000);
      } catch (error) {
        console.error('Email Verification Error:', error);
        setVerificationStatus('error');
      }
    };

    verifyEmail();
  }, [location, navigate]);

  return (
    <Container maxWidth="xs">
      <Box 
        sx={{ 
          marginTop: 8, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center' 
        }}
      >
        {verificationStatus === 'pending' && (
          <>
            <CircularProgress />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Verifying your email...
            </Typography>
          </>
        )}

        {verificationStatus === 'success' && (
          <Alert severity="success" sx={{ width: '100%' }}>
            Email verified successfully! Redirecting to login...
          </Alert>
        )}

        {verificationStatus === 'error' && (
          <Alert severity="error" sx={{ width: '100%' }}>
            Email verification failed. Please try again or contact support.
          </Alert>
        )}
      </Box>
    </Container>
  );
};

export default VerifyEmail;
