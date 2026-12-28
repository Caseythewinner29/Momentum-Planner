import React, { createContext, useContext } from 'react';

// Momentum Planner runs locally with no account and no server, so
// there is no login step. Casey is always signed in on her own device.
// This keeps the same shape the rest of the app expects.
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const value = {
    user: { id: 'local-user', full_name: 'Casey Goldstein', email: '' },
    isAuthenticated: true,
    isLoadingAuth: false,
    isLoadingPublicSettings: false,
    authError: null,
    appPublicSettings: null,
    logout: () => {},
    navigateToLogin: () => {},
    checkAppState: () => {},
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
