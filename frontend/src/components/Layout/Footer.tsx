import { Box, Container, Typography, Link, Grid } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: (theme) =>
          theme.palette.mode === 'light'
            ? theme.palette.grey[200]
            : theme.palette.grey[800],
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              RealtyConnect
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Connecting buyers, renters, and property owners in one seamless platform.
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Quick Links
            </Typography>
            <Link component={RouterLink} to="/properties" color="text.secondary" display="block">
              Properties
            </Link>
            <Link component={RouterLink} to="/about" color="text.secondary" display="block">
              About Us
            </Link>
            <Link component={RouterLink} to="/contact" color="text.secondary" display="block">
              Contact
            </Link>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Legal
            </Typography>
            <Link component={RouterLink} to="/privacy" color="text.secondary" display="block">
              Privacy Policy
            </Link>
            <Link component={RouterLink} to="/terms" color="text.secondary" display="block">
              Terms of Service
            </Link>
          </Grid>
        </Grid>
        <Box mt={5}>
          <Typography variant="body2" color="text.secondary" align="center">
            {'Copyright © '}
            <Link color="inherit" component={RouterLink} to="/">
              RealtyConnect
            </Link>{' '}
            {new Date().getFullYear()}
            {'. Created by David Wantula Makungu (DWM)'}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
