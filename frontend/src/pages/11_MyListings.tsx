import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Grid, 
  Card, 
  CardMedia, 
  CardContent, 
  CardActions, 
  Button,
  Chip,
  IconButton
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Visibility as VisibilityIcon 
} from '@mui/icons-material';
import { supabase } from '../services/supabaseClient';

interface Property {
  id: string;
  title: string;
  type: string;
  price: number;
  location: string;
  imageUrl: string;
  status: 'active' | 'pending' | 'sold';
}

const MyListings: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([
    {
      id: '1',
      title: 'Cozy Downtown Apartment',
      type: 'Apartment',
      price: 250000,
      location: 'New York, NY',
      imageUrl: 'https://via.placeholder.com/300x200',
      status: 'active'
    },
    {
      id: '2',
      title: 'Spacious Family Home',
      type: 'House',
      price: 450000,
      location: 'San Francisco, CA',
      imageUrl: 'https://via.placeholder.com/300x200',
      status: 'pending'
    }
  ]);

  const handleEditProperty = (propertyId: string) => {
    // TODO: Implement property edit navigation
    console.log(`Editing property ${propertyId}`);
  };

  const handleDeleteProperty = (propertyId: string) => {
    // TODO: Implement property deletion
    console.log(`Deleting property ${propertyId}`);
  };

  const handleViewProperty = (propertyId: string) => {
    // TODO: Implement property details view
    console.log(`Viewing property ${propertyId}`);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" gutterBottom>
          My Property Listings
        </Typography>

        <Grid container spacing={3}>
          {properties.map((property) => (
            <Grid item xs={12} sm={6} md={4} key={property.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={property.imageUrl}
                  alt={property.title}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">{property.title}</Typography>
                    <Chip 
                      label={property.status.charAt(0).toUpperCase() + property.status.slice(1)} 
                      color={
                        property.status === 'active' ? 'success' : 
                        property.status === 'pending' ? 'warning' : 'default'
                      }
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {property.type} in {property.location}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ${property.price.toLocaleString()}
                  </Typography>
                </CardContent>
                <CardActions>
                  <IconButton 
                    color="primary" 
                    onClick={() => handleViewProperty(property.id)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton 
                    color="secondary" 
                    onClick={() => handleEditProperty(property.id)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    color="error" 
                    onClick={() => handleDeleteProperty(property.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {properties.length === 0 && (
          <Box textAlign="center" mt={4}>
            <Typography variant="h6" color="text.secondary">
              You haven't listed any properties yet.
            </Typography>
            <Button 
              variant="contained" 
              color="primary" 
              sx={{ mt: 2 }}
              onClick={() => window.location.href = '/list-property'}
            >
              List Your First Property
            </Button>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default MyListings;
