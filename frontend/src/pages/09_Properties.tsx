import React from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia 
} from '@mui/material';

const Properties: React.FC = () => {
  // Mock property data (replace with actual data later)
  const properties = [
    {
      id: 1,
      title: 'Cozy Apartment in Downtown',
      description: 'Modern 2-bedroom apartment with city views',
      price: '$2,500/month',
      image: 'https://via.placeholder.com/300x200'
    },
    {
      id: 2,
      title: 'Spacious Family Home',
      description: '4-bedroom house in a quiet neighborhood',
      price: '$4,500/month',
      image: 'https://via.placeholder.com/300x200'
    }
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" gutterBottom>
          Property Listings
        </Typography>
        <Grid container spacing={3}>
          {properties.map((property) => (
            <Grid item xs={12} sm={6} md={4} key={property.id}>
              <Card>
                <CardMedia
                  component="img"
                  height="200"
                  image={property.image}
                  alt={property.title}
                />
                <CardContent>
                  <Typography variant="h6">{property.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {property.description}
                  </Typography>
                  <Typography variant="subtitle1" color="primary">
                    {property.price}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default Properties;
