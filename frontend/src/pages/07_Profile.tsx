import React, { useState, ChangeEvent, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  TextField,
  Select,
  MenuItem,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import { CloudUpload as CloudUploadIcon, Delete as DeleteIcon } from '@mui/icons-material';

const propertyTypes = ['House', 'Apartment', 'Commercial', 'Land'];

const Profile: React.FC = () => {
  const [profilePicture, setProfilePicture] = useState('profile.jpg');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [propertyDetails, setPropertyDetails] = useState({
    title: '',
    type: '',
    price: '',
    description: '',
  });
  const profileUploadRef = useRef<HTMLInputElement>(null);
  const mediaUploadRef = useRef<HTMLInputElement>(null);

  const handleMediaUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    const validFiles = files.filter((file) => ['image/jpeg', 'image/png', 'video/mp4'].includes(file.type));
    setMediaFiles((prev) => [...prev, ...validFiles].slice(0, 5));
  };

  const handleInputChange = ({ target: { name, value } }: ChangeEvent<HTMLInputElement>) =>
    setPropertyDetails((prev) => ({ ...prev, [name]: value }));

  const triggerMediaUpload = () => mediaUploadRef.current?.click();

  const previewProfilePicture = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setProfilePicture(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProperty = () => {
    if (propertyDetails.description.length < 100) {
      alert('Property description must be at least 100 characters.');
      return;
    }

    console.log('Submitting Property:', {
      ...propertyDetails,
      mediaFiles,
    });
  };

  return (
    <Box sx={{ backgroundColor: '#000', color: '#fff', minHeight: '100vh', py: 3 }}>
      {/* Header Section */}
      <Box sx={{ textAlign: 'center', py: 5, borderBottom: '1px solid #333' }}>
        <Tooltip title="Change Profile Picture">
          <Box
            component="img"
            src={profilePicture}
            alt="Profile"
            sx={{
              borderRadius: '50%',
              width: 120,
              height: 120,
              objectFit: 'cover',
              border: '4px solid #ff8c00',
              mb: 2,
              cursor: 'pointer',
            }}
            onClick={() => profileUploadRef.current?.click()}
          />
        </Tooltip>
        <Typography variant="h4" fontWeight={600}>
          John Zulu
        </Typography>
        <Typography variant="body1" color="orange">
          Real Estate Agent | Connecting You with Dream Homes
        </Typography>
        <input
          type="file"
          ref={profileUploadRef}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={previewProfilePicture}
        />
      </Box>

      {/* Post Property Section */}
      <Container maxWidth="lg">
        <Paper elevation={3} sx={{ p: 4, mt: 4, backgroundColor: '#111' }}>
          <Typography variant="h5" textAlign="center" mb={4} fontWeight={600} color="orange">
            Post Your Property
          </Typography>

          {/* Media Upload */}
          <Box
            sx={{
              border: '2px dashed #ff8c00',
              p: 3,
              mb: 4,
              textAlign: 'center',
              cursor: 'pointer',
            }}
            onClick={triggerMediaUpload}
          >
            <CloudUploadIcon sx={{ fontSize: 60, color: '#ff8c00', mb: 2 }} />
            <Typography variant="h6">Click to Upload Media</Typography>
            <Typography variant="body2" color="text.secondary">
              Upload up to 5 images and 1 video (JPG, PNG, MP4)
            </Typography>
            <input
              type="file"
              ref={mediaUploadRef}
              accept="image/jpeg,image/png,video/mp4"
              multiple
              style={{ display: 'none' }}
              onChange={handleMediaUpload}
            />
          </Box>

          {mediaFiles.length > 0 && (
            <Grid container spacing={2}>
              {mediaFiles.map((file, index) => (
                <Grid item xs={6} sm={4} md={3} key={index}>
                  <Paper sx={{ position: 'relative', backgroundColor: '#222' }}>
                    <Box
                      component="img"
                      src={URL.createObjectURL(file)}
                      alt={`Media ${index + 1}`}
                      sx={{ width: '100%', height: 150, objectFit: 'cover' }}
                    />
                    <IconButton
                      size="small"
                      sx={{ position: 'absolute', top: 5, right: 5, color: '#ff8c00' }}
                      onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== index))}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Property Form */}
          <Grid container spacing={3} mt={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Property Title"
                name="title"
                value={propertyDetails.title}
                onChange={handleInputChange}
                sx={{ backgroundColor: '#222', color: '#fff' }}
              />
            </Grid>
            <Grid item xs={12}>
              <Select
                fullWidth
                value={propertyDetails.type}
                displayEmpty
                onChange={(e) =>
                  setPropertyDetails((prev) => ({ ...prev, type: e.target.value }))
                }
                sx={{ backgroundColor: '#222', color: '#fff' }}
              >
                <MenuItem value="">Select Property Type</MenuItem>
                {propertyTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                value={propertyDetails.price}
                onChange={handleInputChange}
                sx={{ backgroundColor: '#222', color: '#fff' }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={propertyDetails.description}
                onChange={handleInputChange}
                multiline
                rows={4}
                sx={{ backgroundColor: '#222', color: '#fff' }}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                sx={{ mt: 4, backgroundColor: '#ff8c00', color: '#000' }}
                onClick={handleSubmitProperty}
              >
                Submit Property
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default Profile;
