import React, { useState } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Button, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia, 
  useMediaQuery, 
  useTheme,
  Divider
} from '@mui/material';
import { 
  Search as SearchIcon, 
  Home as HomeIcon, 
  Person as PersonIcon, 
  RealEstate as RealEstateIcon 
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

// Mock data for featured properties (replace with actual data source)
const featuredProperties = [
  {
    id: 1,
    title: 'Modern Apartment in Lusaka',
    price: 'ZMW 750,000',
    image: '/path/to/apartment-image.jpg',
    bedrooms: 3,
    bathrooms: 2,
    area: '180 sqm'
  },
  {
    id: 2,
    title: 'Luxury Villa in Woodlands',
    price: 'ZMW 2,500,000',
    image: '/path/to/villa-image.jpg',
    bedrooms: 4,
    bathrooms: 3,
    area: '350 sqm'
  }
];

const Home: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const features = [
    {
      icon: <HomeIcon sx={{ fontSize: 60, color: 'primary.main' }} />,
      title: 'Extensive Listings',
      description: 'Explore a diverse range of properties tailored to your needs.'
    },
    {
      icon: <SearchIcon sx={{ fontSize: 60, color: 'primary.main' }} />,
      title: 'Advanced Filters',
      description: 'Find your perfect property with precise, customizable search options.'
    },
    {
      icon: <PersonIcon sx={{ fontSize: 60, color: 'primary.main' }} />,
      title: 'Direct Connections',
      description: 'Connect seamlessly with property owners and verified agents.'
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#f4f4f4'
    }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #ff8c00, #ff5722)',
          color: 'white',
          py: { xs: 4, md: 8 },
          mb: 6,
          borderRadius: '0 0 20px 20px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}
      >
        <Container maxWidth="lg">
          <Typography
            component="h1"
            variant={isMobile ? 'h3' : 'h2'}
            gutterBottom
            sx={{ 
              fontWeight: 'bold', 
              mb: 2,
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)' 
            }}
          >
            Discover Your Ideal Property
          </Typography>
          
          <Typography 
            variant={isMobile ? 'body1' : 'h5'} 
            sx={{ 
              maxWidth: 600, 
              mx: 'auto', 
              mb: 4,
              opacity: 0.9 
            }}
          >
            Explore thousands of properties, connect with verified owners, and transform your real estate dreams into reality.
          </Typography>
          
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              flexDirection: isMobile ? 'column' : 'row',
              gap: 2,
              alignItems: 'center' 
            }}
          >
            <Button
              component={RouterLink}
              to="/properties"
              variant="contained"
              size="large"
              startIcon={<SearchIcon />}
              sx={{ 
                bgcolor: 'secondary.main', 
                color: 'primary.contrastText',
                px: 3,
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'secondary.dark' 
                }
              }}
            >
              Browse Properties
            </Button>
            
            <Button
              component={RouterLink}
              to="/create-listing"
              variant="outlined"
              size="large"
              sx={{ 
                color: 'white', 
                borderColor: 'white',
                px: 3,
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'rgba(255,255,255,0.2)' 
                }
              }}
            >
              List Your Property
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Box 
                sx={{ 
                  textAlign: 'center', 
                  p: 2,
                  transition: 'transform 0.3s',
                  '&:hover': { 
                    transform: 'scale(1.05)' 
                  }
                }}
              >
                {feature.icon}
                <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
                  {feature.title}
                </Typography>
                <Typography color="text.secondary">
                  {feature.description}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Properties */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Typography 
          variant="h4" 
          align="center" 
          gutterBottom 
          sx={{ mb: 4, color: 'primary.main' }}
        >
          Featured Properties
        </Typography>
        <Grid container spacing={3}>
          {featuredProperties.map((property) => (
            <Grid item xs={12} md={6} key={property.id}>
              <Card 
                sx={{ 
                  display: 'flex', 
                  height: '100%',
                  transition: 'transform 0.3s',
                  '&:hover': { 
                    transform: 'scale(1.02)' 
                  }
                }}
              >
                <CardMedia
                  component="img"
                  sx={{ width: 200, height: 200, objectFit: 'cover' }}
                  image={property.image}
                  alt={property.title}
                />
                <CardContent sx={{ flex: 1 }}>
                  <Typography variant="h6">{property.title}</Typography>
                  <Typography variant="subtitle1" color="primary">
                    {property.price}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {property.bedrooms} Beds | {property.bathrooms} Baths | {property.area}
                  </Typography>
                  <Button 
                    variant="outlined" 
                    size="small" 
                    sx={{ mt: 2 }}
                    component={RouterLink}
                    to={`/property/${property.id}`}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Home;
