import React, { useState } from 'react';
import { 
  Box, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  Paper,
  Button,
  Typography,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Person as ProfileIcon,
  Group as FriendsIcon,
  PhotoLibrary as PhotosIcon,
  Bookmark as SavedIcon,
  Settings as SettingsIcon,
  CloudUpload as UploadIcon,
  PhotoCamera as CameraIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const ProfilePictureContainer = styled(Box)(({ theme }) => ({
  width: '150px',
  height: '150px',
  borderRadius: '50%',
  backgroundColor: '#555',
  border: `4px solid ${theme.palette.background.default}`,
  position: 'relative',
  margin: '0 auto',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const UploadIconOverlay = styled(Box)(({ theme }) => ({
  position: 'absolute',
  bottom: 0,
  right: 0,
  backgroundColor: theme.palette.primary.main,
  width: '30px',
  height: '30px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#fff',
  cursor: 'pointer',
}));

const UploadButton = styled(Button)(({ theme }) => ({
  border: `2px solid ${theme.palette.primary.main}`,
  backgroundColor: 'transparent',
  color: theme.palette.primary.main,
  '&:hover': {
    backgroundColor: 'rgba(255, 140, 0, 0.1)',
  },
}));

interface SidebarMenuItem {
  icon: React.ReactNode;
  text: string;
}

const ProfileLeftSidebar: React.FC = () => {
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [backgroundPic, setBackgroundPic] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>, 
    setImage: React.Dispatch<React.SetStateAction<string | null>>,
    imageType: 'profile' | 'background'
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        setUploadError(`Invalid ${imageType} picture type. Please upload a JPEG, PNG, or GIF.`);
        return;
      }

      if (file.size > maxSize) {
        setUploadError(`${imageType.charAt(0).toUpperCase() + imageType.slice(1)} picture is too large. Maximum size is 5MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setUploadError(null);
      };
      reader.onerror = () => {
        setUploadError(`Error reading ${imageType} picture. Please try again.`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCloseError = () => {
    setUploadError(null);
  };

  const menuItems: SidebarMenuItem[] = [
    { icon: <ProfileIcon />, text: 'Timeline' },
    { icon: <FriendsIcon />, text: 'Friends' },
    { icon: <PhotosIcon />, text: 'Photos' },
    { icon: <SavedIcon />, text: 'Saved' },
    { icon: <SettingsIcon />, text: 'Profile Settings' }
  ];

  return (
    <Paper elevation={3} sx={{ p: 2, backgroundColor: '#333', color: '#fff' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
        <ProfilePictureContainer>
          {profilePic && (
            <img 
              src={profilePic} 
              alt="Profile" 
              style={{ 
                width: '100%', 
                height: '100%', 
                borderRadius: '50%',
                objectFit: 'cover' 
              }} 
            />
          )}
          <UploadButton 
            component="label" 
            variant="outlined"
            sx={{ 
              position: 'absolute', 
              bottom: '-10px', 
              left: '50%', 
              transform: 'translateX(-50%)' 
            }}
          >
            Upload Profile Picture
            <VisuallyHiddenInput 
              type="file" 
              accept="image/jpeg,image/png,image/gif" 
              onChange={(e) => handleFileUpload(e, setProfilePic, 'profile')} 
            />
          </UploadButton>
        </ProfilePictureContainer>
        <Button
          component="label"
          variant="contained"
          color="secondary"
          startIcon={<UploadIcon />}
          sx={{ alignSelf: 'center' }}
        >
          Upload Background Picture
          <VisuallyHiddenInput 
            type="file" 
            accept="image/jpeg,image/png,image/gif" 
            onChange={(e) => handleFileUpload(e, setBackgroundPic, 'background')} 
          />
        </Button>

        {backgroundPic && (
          <Box sx={{ alignSelf: 'center', mt: 2 }}>
            <Typography variant="subtitle2">Background Picture Preview:</Typography>
            <img 
              src={backgroundPic} 
              alt="Background" 
              style={{ 
                maxWidth: '300px', 
                maxHeight: '200px', 
                objectFit: 'cover' 
              }} 
            />
          </Box>
        )}
      </Box>

      {/* Error Handling Snackbar */}
      <Snackbar 
        open={!!uploadError} 
        autoHideDuration={6000} 
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseError} 
          severity="error" 
          sx={{ width: '100%' }}
        >
          {uploadError}
        </Alert>
      </Snackbar>

      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} button={true} sx={{ 
            '&:hover': { 
              backgroundColor: 'rgba(255, 140, 0, 0.1)' 
            } 
          }}>
            <ListItemIcon sx={{ color: '#FF8C00' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default ProfileLeftSidebar;
