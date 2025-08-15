require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function testSupabaseConnection() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase URL or Anon Key is missing');
    process.exit(1);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Simple test to check connection
    const { data, error } = await supabase
      .from('test_table') // Replace with an actual table in your Supabase project
      .select('*')
      .limit(1);

    if (error) {
      console.error('Supabase connection test failed:', error);
      process.exit(1);
    }

    console.log('Supabase connection successful!');
    console.log('Test data:', data);
  } catch (err) {
    console.error('Error connecting to Supabase:', err);
    process.exit(1);
  }
}

testSupabaseConnection();
