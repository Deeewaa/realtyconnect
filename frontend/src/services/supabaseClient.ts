import { createClient, SupabaseClient, AuthResponse } from '@supabase/supabase-js';

// Ensure environment variables are correctly typed
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key:', supabaseAnonKey ? 'Present' : 'Missing');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase configuration. Please check your environment variables.');
  throw new Error('Missing Supabase environment variables');
}

class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

// Configure Supabase client with persistent session and enhanced error handling
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    storage: window.localStorage,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  global: {
    headers: { 
      'x-client-info': 'realtyconnect-frontend/1.0.0' 
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Enhanced global error handling
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  try {
    const response = await originalFetch(...args);
    return response;
  } catch (error) {
    console.error('Fetch Error:', error);
    // Additional network error logging
    if (error instanceof TypeError) {
      console.error('Network Error Details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
    }
    throw error;
  }
};

// Add global error handling
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    console.log('User signed in:', session);
  } else if (event === 'SIGNED_OUT') {
    console.log('User signed out');
  }
});

export const signUp = async (
  email: string, 
  password: string, 
  username: string, 
  role: string
) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          role,
          profileComplete: false
        }
      }
    });

    if (error) throw new AuthenticationError(error.message);
    return data;
  } catch (error) {
    console.error('Signup Error:', error);
    throw error;
  }
};

export const signInWithFacebook = async (options?: any): Promise<AuthResponse> => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'facebook',
      options: {
        scopes: 'public_profile,email',
        redirectTo: import.meta.env.VITE_CLIENT_URL,
        ...options?.options
      }
    });

    if (error) throw new AuthenticationError(error.message);
    return { data, error: null };
  } catch (error) {
    console.error('Facebook Login Error:', error);
    return { data: null, error: error instanceof Error ? error : new Error('Unknown error') };
  }
};

export const signInWithRetry = async (
  credentials: { email: string; password: string }, 
  maxRetries: number = 3
): Promise<{ data: any; error: any }> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      // Validate credentials before sending
      if (!credentials.email || !credentials.password) {
        throw new AuthenticationError('Email and password are required');
      }

      // Ensure clean JSON serialization
      const payload = JSON.stringify({
        email: credentials.email,
        password: credentials.password
      });

      console.log('Login Payload:', { 
        email: credentials.email, 
        passwordLength: credentials.password.length 
      });

      const result = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (result.error) {
        console.error(`Login attempt ${retries + 1} failed:`, result.error);
        
        // Specific error handling
        if (result.error.message.includes('Invalid login credentials')) {
          throw new AuthenticationError('Invalid email or password');
        }
        
        // Check for specific error types
        if (result.error.message.includes('Could not parse request body')) {
          console.error('JSON Parsing Error: Check credentials format');
          throw new AuthenticationError('Invalid credentials format');
        }
        
        retries++;
        continue;
      }

      return result;
    } catch (error: any) {
      console.error(`Network error on attempt ${retries + 1}:`, error);
      
      // Check for specific network errors
      if (error instanceof TypeError || 
          (error.name === 'AuthRetryableFetchError') ||
          error.message.includes('Service Unavailable')) {
        retries++;
        continue;
      }

      throw error;
    }
  }

  throw new AuthenticationError('Authentication failed after multiple attempts');
};

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut({
      scope: 'global' // Sign out from all devices
    });
    
    // Clear local storage to ensure complete logout
    localStorage.clear();
    
    if (error) throw new AuthenticationError(error.message);
  } catch (error) {
    console.error('Signout Error:', error);
    throw error;
  }
};

export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error || !user) {
      return null;
    }

    return user;
  } catch (error) {
    console.error('Get Current User Error:', error);
    return null;
  }
};

// Network Connectivity Utility
export const checkNetworkConnectivity = (): boolean => {
  const isOnline = navigator.onLine;
  const hasValidSupabaseConfig = 
    !!import.meta.env.VITE_SUPABASE_URL && 
    !!import.meta.env.VITE_SUPABASE_ANON_KEY;

  console.group('Network Connectivity Check');
  console.log('Online Status:', isOnline);
  console.log('Supabase Configuration:', hasValidSupabaseConfig);
  console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
  console.groupEnd();

  return isOnline && hasValidSupabaseConfig;
};
