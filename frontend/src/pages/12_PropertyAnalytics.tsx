import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Grid, 
  Paper, 
  Card, 
  CardContent,
  Divider
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const PropertyAnalytics: React.FC = () => {
  const [analyticsData] = useState({
    viewCount: [
      { month: 'Jan', views: 120 },
      { month: 'Feb', views: 180 },
      { month: 'Mar', views: 220 },
      { month: 'Apr', views: 300 },
      { month: 'May', views: 250 },
      { month: 'Jun', views: 400 }
    ],
    propertyPerformance: [
      { property: 'Downtown Apartment', revenue: 45000, views: 350 },
      { property: 'Suburban House', revenue: 65000, views: 500 },
      { property: 'Beach Condo', revenue: 35000, views: 250 }
    ]
  });

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" gutterBottom>
          Property Performance Analytics
        </Typography>

        <Grid container spacing={3}>
          {/* Property Views Over Time */}
          <Grid item xs={12} md={8}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Property Views by Month
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.viewCount}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="views" fill="#8884d8" name="Views" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Quick Performance Metrics */}
          <Grid item xs={12} md={4}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1">Total Properties</Typography>
                    <Typography variant="h5" color="primary">3</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1">Total Revenue</Typography>
                    <Typography variant="h5" color="success.main">$145,000</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1">Average Views</Typography>
                    <Typography variant="h5" color="info.main">367</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>

          {/* Detailed Property Performance */}
          <Grid item xs={12}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Individual Property Performance
              </Typography>
              <Grid container spacing={2}>
                {analyticsData.propertyPerformance.map((property, index) => (
                  <Grid item xs={12} key={index}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle1">{property.property}</Typography>
                      <Box display="flex" gap={2}>
                        <Typography variant="body2" color="text.secondary">
                          Revenue: ${property.revenue.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Views: {property.views}
                        </Typography>
                      </Box>
                    </Box>
                    {index < analyticsData.propertyPerformance.length - 1 && <Divider sx={{ my: 1 }} />}
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default PropertyAnalytics;
