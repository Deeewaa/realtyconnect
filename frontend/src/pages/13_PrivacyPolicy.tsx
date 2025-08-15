import React from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Link as MuiLink 
} from '@mui/material';
import { Link } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Privacy Policy
        </Typography>
        <Typography variant="subtitle1" color="textSecondary" gutterBottom>
          Last Updated: December 19, 2024
        </Typography>

        <Typography variant="body1" paragraph>
          Welcome to RealtyConnect. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our services.
        </Typography>

        <Typography variant="h6" gutterBottom>
          1. Information We Collect
        </Typography>
        <Typography variant="body1" paragraph>
          We collect information you provide directly to us, including:
          <ul>
            <li>Name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Username</li>
            <li>Password</li>
            <li>Contact preferences</li>
          </ul>
        </Typography>

        <Typography variant="h6" gutterBottom>
          2. How We Use Your Information
        </Typography>
        <Typography variant="body1" paragraph>
          We use the information we collect to:
          <ul>
            <li>Provide and maintain our services</li>
            <li>Authenticate users</li>
            <li>Communicate with you</li>
            <li>Improve user experience</li>
          </ul>
        </Typography>

        <Typography variant="h6" gutterBottom>
          3. Information Sharing
        </Typography>
        <Typography variant="body1" paragraph>
          We do not sell your personal information. We may share information with:
          <ul>
            <li>Service providers</li>
            <li>Legal requirements</li>
            <li>With your consent</li>
          </ul>
        </Typography>

        <Typography variant="h6" gutterBottom>
          4. Your Rights
        </Typography>
        <Typography variant="body1" paragraph>
          You have the right to:
          <ul>
            <li>Access your personal information</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of marketing communications</li>
          </ul>
        </Typography>

        <Typography variant="h6" gutterBottom>
          5. Contact Us
        </Typography>
        <Typography variant="body1" paragraph>
          For privacy-related inquiries, please contact us at: 
          <MuiLink href="mailto:davidwantula@icloud.com">
            davidwantula@icloud.com
          </MuiLink>
        </Typography>

        <Typography variant="body2" color="textSecondary" sx={{ mt: 4 }}>
          © {new Date().getFullYear()} RealtyConnect. All rights reserved.
        </Typography>
      </Box>
    </Container>
  );
};

export default PrivacyPolicy;
