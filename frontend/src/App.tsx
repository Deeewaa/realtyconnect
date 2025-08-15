import { lazy, Suspense } from 'react'
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { CircularProgress, Box } from '@mui/material';
import theme from './theme';
import { darkOrangeTheme } from './theme/darkOrangeTheme';

// Lazy-loaded components
const Layout = lazy(() => import('./components/Layout'));
const Navbar = lazy(() => import('./components/Navbar'));
const Home = lazy(() => import('./pages/01_Home'));
const Login = lazy(() => import('./pages/02_Login'));
const Register = lazy(() => import('./pages/03_Register'));
const VerifyEmail = lazy(() => import('./pages/04_VerifyEmail'));
const CompleteProfile = lazy(() => import('./pages/05_CompleteProfile'));
const Dashboard = lazy(() => import('./pages/06_Dashboard'));
const Profile = lazy(() => import('./pages/07_Profile'));
const ListProperty = lazy(() => import('./pages/08_ListProperty'));
const Properties = lazy(() => import('./pages/09_Properties'));
const PropertyListing = lazy(() => import('./pages/10_PropertyListing'));
const MyListings = lazy(() => import('./pages/11_MyListings'));
const PropertyAnalytics = lazy(() => import('./pages/12_PropertyAnalytics'));
const PrivacyPolicy = lazy(() => import('./pages/13_PrivacyPolicy'));
const NotFound = lazy(() => import('./pages/14_NotFound'));

// Protected Route Component
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate 
} from 'react-router-dom';
import { supabase } from './services/supabaseClient';
import React from 'react';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('Auth Check Error:', err);
        setIsAuthenticated(false);
      }
    };

    checkAuthStatus();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Loading state
  if (isAuthenticated === null) {
    return (
      <ThemeProvider theme={darkOrangeTheme}>
        <CssBaseline />
        <Box 
          sx={{ 
            backgroundColor: 'background.default', 
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'text.primary'
          }}
        >
          <CircularProgress color="primary" />
        </Box>
      </ThemeProvider>
    );
  }

  // Not authenticated
  if (isAuthenticated === false) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated 
  return <>{children}</>;
};

function App() {
  return (
    <ThemeProvider theme={darkOrangeTheme}>
      <CssBaseline />
      <Router>
        <Suspense 
          fallback={
            <Box 
              sx={{ 
                backgroundColor: 'background.default', 
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'text.primary'
              }}
            >
              <CircularProgress color="primary" />
            </Box>
          }
        >
          <Navbar />
          <Layout>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />
              
              {/* Protected Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/list-property" 
                element={
                  <ProtectedRoute>
                    <ListProperty />
                  </ProtectedRoute>
                } 
              />
              <Route path="/properties" element={<Properties />} />
              <Route path="/property/:id" element={<PropertyListing />} />
              <Route 
                path="/my-listings" 
                element={
                  <ProtectedRoute>
                    <MyListings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/property-analytics" 
                element={
                  <ProtectedRoute>
                    <PropertyAnalytics />
                  </ProtectedRoute>
                } 
              />

              {/* Legal Routes */}
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />

              {/* Catch-all Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

export default App;
