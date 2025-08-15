import React from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  List, 
  ListItem, 
  ListItemAvatar, 
  Avatar, 
  ListItemText, 
  SxProps,
  Theme
} from '@mui/material';
import { styled } from '@mui/material/styles';

const CoverPhotoContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '300px',
  backgroundColor: '#333',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  marginBottom: '75px', // Space for profile picture
}));

const ProfilePictureContainer = styled(Avatar)(({ theme }) => ({
  width: '150px',
  height: '150px',
  border: `4px solid ${theme.palette.background.default}`,
  position: 'absolute',
  bottom: '-75px',
  left: '50%',
  transform: 'translateX(-50%)',
  backgroundColor: '#555',
}));

interface Friend {
  id: number;
  name: string;
  avatar: string;
}

interface Shortcut {
  id: number;
  name: string;
  icon: string;
}

const ProfileRightSidebar: React.FC = () => {
  const onlineFriends: Friend[] = [
    { id: 1, name: 'Alice Johnson', avatar: '/avatar1.jpg' },
    { id: 2, name: 'Bob Smith', avatar: '/avatar2.jpg' },
    { id: 3, name: 'Charlie Brown', avatar: '/avatar3.jpg' }
  ];

  const shortcuts: Shortcut[] = [
    { id: 1, name: 'Tech Community', icon: '💻' },
    { id: 2, name: 'Photography Group', icon: '📷' },
    { id: 3, name: 'Travel Enthusiasts', icon: '✈️' }
  ];

  const avatarSx: SxProps<Theme> = {
    border: '2px solid #ff8c00', 
    boxShadow: '0 0 5px #ff8c00',
    width: 56,
    height: 56
  };

  const listItemSx: SxProps<Theme> = {
    '&:hover': { 
      backgroundColor: 'rgba(255, 140, 0, 0.1)' 
    }
  };

  return (
    <Box sx={{ backgroundColor: '#333', color: '#fff' }}>
      <CoverPhotoContainer>
        <ProfilePictureContainer />
      </CoverPhotoContainer>

      {/* Online Friends */}
      <Paper elevation={3} sx={{ p: 2, mb: 2, mt: 10, backgroundColor: '#444' }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#ff8c00' }}>
          Online Friends
        </Typography>
        <List>
          {onlineFriends.map((friend) => (
            <ListItem key={friend.id} sx={listItemSx}>
              <ListItemAvatar>
                <Avatar 
                  src={friend.avatar} 
                  sx={avatarSx}
                />
              </ListItemAvatar>
              <ListItemText primary={friend.name} />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* Shortcuts */}
      <Paper elevation={3} sx={{ p: 2, mb: 2, backgroundColor: '#444' }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#ff8c00' }}>
          Shortcuts
        </Typography>
        <List>
          {shortcuts.map((shortcut) => (
            <ListItem key={shortcut.id} sx={listItemSx}>
              <ListItemText 
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ marginRight: 10 }}>{shortcut.icon}</span>
                    {shortcut.name}
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default ProfileRightSidebar;
