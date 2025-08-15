import { createClient } from '@supabase/supabase-js';

// Supabase credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate Supabase credentials
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase configuration');
  throw new Error('Supabase URL or Anon Key is missing');
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Supabase service with utility functions
export const supabaseService = {
  // Upload file to Supabase storage
  async uploadFile(file: File, bucket: string, path: string) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Supabase upload error:', error);
      throw error;
    }
  },

  // Get public URL for a file
  getPublicUrl(bucket: string, path: string) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },

  // Verify Supabase connection
  async testConnection() {
    try {
      const { data, error } = await supabase
        .from('test_table') // Replace with an actual table if needed
        .select('*')
        .limit(1);

      if (error) {
        console.error('Supabase connection test failed:', error);
        return false;
      }

      console.log('Supabase connection successful');
      return true;
    } catch (err) {
      console.error('Supabase connection error:', err);
      return false;
    }
  }
};
