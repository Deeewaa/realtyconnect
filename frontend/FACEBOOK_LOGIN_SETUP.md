# Facebook Login Configuration for RealtyConnect

## Supabase Setup

### OAuth Callback URL
- **URL**: `https://xgjrvkksulucgsrzranp.supabase.co/auth/v1/callback`

### Facebook Developer App Configuration

1. Create a Facebook App
   - Go to [Facebook for Developers](https://developers.facebook.com/)
   - Click "Create App" > "Consumer" > "Create App"

2. App Settings
   - App Domains: 
     * `localhost`
     * `xgjrvkksulucgsrzranp.supabase.co`
   
   - Site URL: 
     * `http://localhost:5173`
     * `https://xgjrvkksulucgsrzranp.supabase.co`

   - Privacy Policy URL: 
     * `http://localhost:5173/privacy-policy`

3. Add Facebook Login Product
   - Go to Products > Add > Facebook Login
   - Configure OAuth Settings
     * Valid OAuth Redirect URIs: 
       - `https://xgjrvkksulucgsrzranp.supabase.co/auth/v1/callback`

4. Get App ID and App Secret
   - Settings > Basic
   - Copy App ID and App Secret

### Supabase Configuration
1. Go to Supabase Project
2. Authentication > Providers
3. Enable Facebook Provider
4. Enter:
   - Client ID: [Your Facebook App ID]
   - Client Secret: [Your Facebook App Secret]

### Recommended Scopes
- `public_profile`
- `email`

## Troubleshooting
- Ensure all URLs are exactly matching
- Check that App ID and Secret are correct
- Verify app is in development or live mode

## Security Notes
- Never commit App Secret to version control
- Use environment variables
