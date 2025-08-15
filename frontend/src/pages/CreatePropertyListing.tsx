import React, { useState, useCallback, useRef } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Grid, 
  MenuItem, 
  Checkbox, 
  FormControlLabel, 
  Container, 
  Paper,
  IconButton,
  Chip
} from '@mui/material';
import { 
  CloudUpload as CloudUploadIcon, 
  Delete as DeleteIcon, 
  AddAPhoto as AddAPhotoIcon 
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

// Define interfaces for type safety
interface PropertyMedia {
  file: File;
  preview: string;
  type: 'image' | 'video';
}

interface PropertyListing {
  title: string;
  type: string;
  price: number;
  paymentTerms: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  description: string;
  virtualTourLink?: string;
  availableDates?: Date;
  features: string[];
}

const PROPERTY_TYPES = [
  'House', 
  'Apartment', 
  'Condo', 
  'Townhouse', 
  'Commercial', 
  'Land'
];

const PROPERTY_FEATURES = [
  'Swimming Pool', 
  'Gym', 
  'Parking', 
  'Security', 
  'Garden', 
  'Balcony', 
  'Air Conditioning', 
  'Heating', 
  'Elevator'
];

const CreatePropertyListing: React.FC = () => {
  const [media, setMedia] = useState<PropertyMedia[]>([]);
  const [propertyDetails, setPropertyDetails] = useState<PropertyListing>({
    title: '',
    type: '',
    price: 0,
    paymentTerms: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    squareFootage: 0,
    bedrooms: 0,
    bathrooms: 0,
    yearBuilt: new Date().getFullYear(),
    description: '',
    features: []
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newMedia = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('image') ? 'image' : 'video' as 'image' | 'video'
    }));

    // Limit total media to 12 (10 images + 2 videos)
    const updatedMedia = [...media, ...newMedia].slice(0, 12);
    setMedia(updatedMedia);
  }, [media]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'video/mp4': ['.mp4']
    },
    multiple: true
  });

  const removeMedia = (index: number) => {
    const newMedia = [...media];
    newMedia.splice(index, 1);
    setMedia(newMedia);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPropertyDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFeatureToggle = (feature: string) => {
    setPropertyDetails(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validation logic
    if (media.length === 0) {
      alert('Please upload at least one image');
      return;
    }

    // Submit property listing
    console.log('Property Details:', propertyDetails);
    console.log('Media:', media);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" gutterBottom sx={{ color: '#ff8c00', mb: 3 }}>
          Post Your Property
        </Typography>

        {/* Media Upload Section */}
        <Box 
          {...getRootProps()} 
          sx={{ 
            border: '2px dashed #ff8c00', 
            borderRadius: 2, 
            p: 3, 
            textAlign: 'center',
            cursor: 'pointer',
            mb: 3
          }}
        >
          <input {...getInputProps()} />
          <CloudUploadIcon sx={{ fontSize: 50, color: '#ff8c00', mb: 2 }} />
          <Typography variant="h6">
            Drag & Drop Images/Videos or Click to Upload
          </Typography>
          <Typography variant="body2" color="text.secondary">
            (Max 10 images, 2 videos - JPG, PNG, MP4)
          </Typography>
        </Box>

        {/* Media Preview */}
        {media.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            {media.map((item, index) => (
              <Box 
                key={index} 
                sx={{ 
                  position: 'relative', 
                  width: 100, 
                  height: 100 
                }}
              >
                {item.type === 'image' ? (
                  <img 
                    src={item.preview} 
                    alt={`Preview ${index}`} 
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'cover',
                      borderRadius: 8 
                    }} 
                  />
                ) : (
                  <video 
                    src={item.preview} 
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'cover',
                      borderRadius: 8 
                    }} 
                  />
                )}
                <IconButton
                  size="small"
                  onClick={() => removeMedia(index)}
                  sx={{ 
                    position: 'absolute', 
                    top: 0, 
                    right: 0, 
                    bgcolor: 'rgba(255,255,255,0.7)' 
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}

        {/* Property Details Form */}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Details */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Property Title"
                name="title"
                value={propertyDetails.title}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Property Type"
                name="type"
                value={propertyDetails.type}
                onChange={handleInputChange}
                required
              >
                {PROPERTY_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Pricing and Location */}
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Price"
                name="price"
                value={propertyDetails.price}
                onChange={handleInputChange}
                InputProps={{ startAdornment: 'ZMW' }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                label="Payment Terms"
                name="paymentTerms"
                value={propertyDetails.paymentTerms}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Location Details */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                name="address"
                value={propertyDetails.address}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="City"
                name="city"
                value={propertyDetails.city}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="State"
                name="state"
                value={propertyDetails.state}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="ZIP Code"
                name="zipCode"
                value={propertyDetails.zipCode}
                onChange={handleInputChange}
                required
              />
            </Grid>

            {/* Property Specifications */}
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Square Footage"
                name="squareFootage"
                value={propertyDetails.squareFootage}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Bedrooms"
                name="bedrooms"
                value={propertyDetails.bedrooms}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Bathrooms"
                name="bathrooms"
                value={propertyDetails.bathrooms}
                onChange={handleInputChange}
                required
              />
            </Grid>

            {/* Additional Details */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Year Built"
                name="yearBuilt"
                value={propertyDetails.yearBuilt}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Virtual Tour Link"
                name="virtualTourLink"
                value={propertyDetails.virtualTourLink || ''}
                onChange={handleInputChange}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Property Description"
                name="description"
                value={propertyDetails.description}
                onChange={handleInputChange}
                required
                helperText="Minimum 100 characters"
                inputProps={{ minLength: 100 }}
              />
            </Grid>

            {/* Features */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Property Features
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {PROPERTY_FEATURES.map((feature) => (
                  <FormControlLabel
                    key={feature}
                    control={
                      <Checkbox
                        checked={propertyDetails.features.includes(feature)}
                        onChange={() => handleFeatureToggle(feature)}
                      />
                    }
                    label={feature}
                  />
                ))}
              </Box>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                sx={{ 
                  bgcolor: '#ff8c00', 
                  color: 'white',
                  py: 1.5,
                  '&:hover': { 
                    bgcolor: '#ff6600' 
                  } 
                }}
              >
                Post Property Listing
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default CreatePropertyListing;
