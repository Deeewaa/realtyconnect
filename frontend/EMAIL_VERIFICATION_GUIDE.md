# Email Verification Configuration for RealtyConnect

## Supabase Email Verification Setup

### 1. Authentication Settings
- Enable Email Confirmations
- Set Redirect URLs for verification

### Email Confirmation Flow
1. User registers with email
2. Supabase sends verification email
3. User clicks verification link
4. Account becomes active

### Recommended Configuration

#### Redirect URLs
- Verification Redirect: `http://localhost:5173/verify-email`
- Password Reset Redirect: `http://localhost:5173/reset-password`

### Custom Email Template

```html
<!DOCTYPE html>
<html>
<body>
  <h2>Verify Your RealtyConnect Account</h2>
  <p>Welcome to RealtyConnect! Click the link below to confirm your email:</p>
  <a href="{{ .ConfirmationURL }}">Confirm Email</a>
  <p>If you didn't create an account, please ignore this email.</p>
  <small>RealtyConnect - Your Real Estate Connection</small>
</body>
</html>
```

### Security Recommendations
- Enable email confirmations
- Set email confirmation timeout
- Implement rate limiting
- Monitor suspicious activities

### Troubleshooting
- Check spam folder
- Verify SMTP settings
- Ensure domain is configured correctly
