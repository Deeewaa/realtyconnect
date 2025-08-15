import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = !!localStorage.getItem('authToken'); // Example check

  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
