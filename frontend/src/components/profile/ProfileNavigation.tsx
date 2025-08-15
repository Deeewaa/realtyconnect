import React from 'react';
import { 
  Tabs, 
  Tab, 
  Box 
} from '@mui/material';

interface ProfileNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const ProfileNavigation: React.FC<ProfileNavigationProps> = ({ 
  activeTab, 
  onTabChange 
}) => {
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    onTabChange(newValue);
  };

  return (
    <Box sx={{ 
      width: '100%', 
      bgcolor: 'background.paper', 
      borderBottom: 1, 
      borderColor: 'divider' 
    }}>
      <Tabs 
        value={activeTab} 
        onChange={handleChange} 
        variant="fullWidth" 
        centered
      >
        <Tab label="Posts" value="Posts" />
        <Tab label="About" value="About" />
        <Tab label="Friends" value="Friends" />
        <Tab label="Photos" value="Photos" />
        <Tab label="Videos" value="Videos" />
      </Tabs>
    </Box>
  );
};

export default ProfileNavigation;
