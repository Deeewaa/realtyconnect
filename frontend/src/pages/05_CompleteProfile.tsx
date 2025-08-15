import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  TextField, 
  Button, 
  Box, 
  Grid, 
  Paper, 
  MenuItem, 
  Avatar,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';
import { supabase } from '../services/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { PersonAdd as PersonAddIcon } from '@mui/icons-material';

interface ProfileCompletion {
  phone: string;
  address: string;
  bio: string;
  role: 'buyer' | 'seller';
  profilePicture?: string;
}

const CompleteProfile: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileCompletion>({
    phone: '',
    address: '',
    bio: '',
    role: 'buyer',
    profilePicture: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [blockingDialogOpen, setBlockingDialogOpen] = useState(false);

  useEffect(() => {
    const checkUserProfile = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          navigate('/login');
          return;
        }

        // Always show complete profile page for new users
        setLoading(false);
        setBlockingDialogOpen(true);
      } catch (err) {
        console.error('Profile Check Error:', err);
        setError('Failed to verify user profile');
        navigate('/login');
      }
    };

    checkUserProfile();
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Generate a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `profile_pictures/${fileName}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl }, error: urlError } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (urlError) {
        throw urlError;
      }

      // Update state
      setProfile(prev => ({ ...prev, profilePicture: publicUrl }));
      setProfilePicturePreview(URL.createObjectURL(file));
    } catch (err) {
      console.error('Profile Picture Upload Error:', err);
      setError('Failed to upload profile picture');
    }
  };

  const validateProfile = (): boolean => {
    // Validate all required fields
    if (!profile.phone.trim()) {
      setError('Phone number is required');
      return false;
    }

    if (!profile.address.trim()) {
      setError('Address is required');
      return false;
    }

    if (!profile.profilePicture) {
      setError('Profile picture is required');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate profile
    if (!validateProfile()) {
      setLoading(false);
      return;
    }

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('User not found');
      }

      // Update user metadata
      const { error } = await supabase.auth.updateUser({
        data: {
          ...profile,
          profileComplete: true,
          username: user.user_metadata?.username || user.email?.split('@')[0]
        }
      });

      if (error) throw error;

      // Navigate to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Profile Completion Error:', err);
      setError(err.message || 'Failed to complete profile');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login');
    } catch (err) {
      console.error('Logout Error:', err);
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

  return (
    <Container component="main" maxWidth="sm">
      {/* Blocking Dialog */}
      <Dialog
        open={blockingDialogOpen}
        aria-labelledby="profile-completion-dialog-title"
        aria-describedby="profile-completion-dialog-description"
        disableEscapeKeyDown
        BackdropProps={{ style: { backgroundColor: 'rgba(0,0,0,0.8)' } }}
      >
        <DialogTitle id="profile-completion-dialog-title">
          Complete Your Profile
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="profile-completion-dialog-description">
            To use RealtyConnect, you must complete your profile. 
            This helps us provide a personalized experience and 
            ensures the safety and authenticity of our community.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleLogout} 
            color="secondary"
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>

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
          p: 4, 
          mt: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
          <PersonAddIcon />
        </Avatar>
        <Typography component="h1" variant="h5" sx={{ mb: 2 }}>
          Profile Completion Required
        </Typography>

        <Box 
          component="form" 
          onSubmit={handleSubmit} 
          sx={{ width: '100%' }}
        >
          <Grid container spacing={2}>
            {/* Profile Picture Upload */}
            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="profile-picture-upload"
                type="file"
                onChange={handleProfilePictureUpload}
                required
              />
              <label htmlFor="profile-picture-upload">
                <Avatar
                  src={profilePicturePreview || profile.profilePicture}
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    cursor: 'pointer',
                    border: '2px solid',
                    borderColor: 'primary.main'
                  }}
                >
                  {!profilePicturePreview && !profile.profilePicture && <PersonAddIcon />}
                </Avatar>
              </label>
            </Grid>

            {/* Phone Number */}
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Phone Number"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                variant="outlined"
                placeholder="Enter your phone number"
                type="tel"
              />
            </Grid>

            {/* Address */}
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Address"
                name="address"
                value={profile.address}
                onChange={handleChange}
                variant="outlined"
                placeholder="Enter your full address"
                multiline
                rows={2}
              />
            </Grid>

            {/* Bio */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Bio (Optional)"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                variant="outlined"
                multiline
                rows={4}
                placeholder="Tell us a bit about yourself"
              />
            </Grid>

            {/* Role Selection */}
            <Grid item xs={12}>
              <TextField
                select
                required
                fullWidth
                label="I am a"
                name="role"
                value={profile.role}
                onChange={handleChange}
                variant="outlined"
              >
                <MenuItem value="buyer">Buyer/Renter</MenuItem>
                <MenuItem value="seller">Seller/Landlord</MenuItem>
              </TextField>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                disabled={loading}
                sx={{ mt: 2 }}
              >
                Complete Profile
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
};

export default CompleteProfile;
