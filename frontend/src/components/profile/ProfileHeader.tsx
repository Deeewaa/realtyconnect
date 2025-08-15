import React, { useState, useCallback } from 'react';
import { 
  Box, 
  Avatar, 
  Typography, 
  IconButton, 
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions
} from '@mui/material';
import { 
  Edit as EditIcon, 
  CameraAlt as CameraIcon,
  CloudUpload as UploadIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

// Styled component for file input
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

const ProfileHeader: React.FC = () => {
  const [coverPhoto, setCoverPhoto] = useState('/default-cover.jpg');
  const [profilePicture, setProfilePicture] = useState('/default-profile.png');
  const [profileName, setProfileName] = useState('John Doe');
  const [profileTitle, setProfileTitle] = useState('Software Engineer');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleFileUpload = useCallback((type: 'cover' | 'profile') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          type === 'cover' 
            ? setCoverPhoto(e.target.result) 
            : setProfilePicture(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }, []);

  const handleEditProfile = () => {
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = () => {
    // Here you would typically save to backend
    setIsEditModalOpen(false);
  };

  return (
    <Box sx={{ position: 'relative', height: '400px' }}>
      {/* Cover Photo */}
      <Box 
        sx={{ 
          width: '100%', 
          height: '350px', 
          backgroundImage: `url(${coverPhoto})`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center',
          position: 'relative',
          transition: 'transform 0.3s ease',
          '&:hover': {
            transform: 'scale(1.01)'
          }
        }}
      >
        <IconButton 
          sx={{ 
            position: 'absolute', 
            bottom: 10, 
            right: 10, 
            backgroundColor: 'rgba(255,255,255,0.7)',
            '&:hover': {
              backgroundColor: 'rgba(255,255,255,0.9)'
            }
          }}
          onClick={() => handleFileUpload('cover')}
        >
          <CameraIcon />
        </IconButton>
      </Box>

      {/* Profile Picture */}
      <Box 
        sx={{ 
          position: 'absolute', 
          bottom: 0, 
          left: '50%', 
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={profilePicture}
            sx={{ 
              width: 168, 
              height: 168, 
              border: '4px solid white', 
              marginBottom: 2,
              transition: 'transform 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)'
              }
            }}
          />
          <IconButton 
            sx={{ 
              position: 'absolute', 
              bottom: 10, 
              right: -20, 
              backgroundColor: 'rgba(255,255,255,0.7)',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.9)'
              }
            }}
            onClick={() => handleFileUpload('profile')}
          >
            <CameraIcon />
          </IconButton>
        </Box>

        {/* User Name */}
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          {profileName}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {profileTitle}
        </Typography>

        {/* Edit Profile Button */}
        <Button 
          variant="contained" 
          startIcon={<EditIcon />} 
          sx={{ mt: 2 }}
          onClick={handleEditProfile}
        >
          Edit Profile
        </Button>
      </Box>

      {/* Edit Profile Modal */}
      <Dialog 
        open={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            fullWidth
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Professional Title"
            fullWidth
            value={profileTitle}
            onChange={(e) => setProfileTitle(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveProfile} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProfileHeader;
