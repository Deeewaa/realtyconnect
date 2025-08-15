import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Divider, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText,
  Button,
  Avatar
} from '@mui/material';
import { 
  Work as WorkIcon,
  School as SchoolIcon,
  Home as HomeIcon,
  Favorite as FavoriteIcon,
  Link as LinkIcon,
  CloudUpload as UploadIcon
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

const ProfileIntro: React.FC = () => {
  const [profilePic, setProfilePic] = useState<string | null>(null);

  const handleProfilePicUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mt: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
        <Avatar
          src={profilePic || '/default-avatar.png'}
          sx={{ 
            width: 150, 
            height: 150, 
            mb: 2,
            border: '4px solid',
            borderColor: 'primary.main'
          }}
        />
        <Button
          component="label"
          variant="contained"
          startIcon={<UploadIcon />}
        >
          Update Profile Picture
          <VisuallyHiddenInput 
            type="file" 
            accept="image/*" 
            onChange={handleProfilePicUpload} 
          />
        </Button>
      </Box>

      <Typography variant="h6" gutterBottom>
        Intro
      </Typography>

      <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic' }}>
        "Living life one code at a time"
      </Typography>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
        Details
      </Typography>

      <List>
        <ListItem>
          <ListItemIcon><WorkIcon /></ListItemIcon>
          <ListItemText 
            primary="Software Engineer" 
            secondary="at Tech Innovations Inc." 
          />
        </ListItem>

        <ListItem>
          <ListItemIcon><SchoolIcon /></ListItemIcon>
          <ListItemText 
            primary="Studied Computer Science" 
            secondary="at University of Technology" 
          />
        </ListItem>

        <ListItem>
          <ListItemIcon><HomeIcon /></ListItemIcon>
          <ListItemText 
            primary="Lives in" 
            secondary="San Francisco, California" 
          />
        </ListItem>

        <ListItem>
          <ListItemIcon><FavoriteIcon /></ListItemIcon>
          <ListItemText 
            primary="Relationship Status" 
            secondary="Single" 
          />
        </ListItem>
      </List>

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
        Social Links
      </Typography>

      <List>
        <ListItem>
          <ListItemIcon><LinkIcon /></ListItemIcon>
          <ListItemText 
            primary="LinkedIn" 
            secondary="linkedin.com/in/johndoe" 
          />
        </ListItem>
        <ListItem>
          <ListItemIcon><LinkIcon /></ListItemIcon>
          <ListItemText 
            primary="GitHub" 
            secondary="github.com/johndoe" 
          />
        </ListItem>
      </List>
    </Paper>
  );
};

export default ProfileIntro;
