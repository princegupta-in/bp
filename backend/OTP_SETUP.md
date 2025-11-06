# OTP Verification Setup Guide

## Environment Variables Required

Add the following environment variables to your `.env` file in the backend directory:

```env
# Email Configuration (for OTP sending)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Gmail Setup Instructions

1. **Enable 2-Step Verification** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this 16-character password as `EMAIL_PASS`

### Alternative Email Services

You can use other email services by changing `EMAIL_SERVICE`:
- **Gmail**: `EMAIL_SERVICE=gmail`
- **Outlook/Hotmail**: `EMAIL_SERVICE=hotmail`
- **Custom SMTP**: Configure manually in `backend/utils/emailService.js`

## Features Implemented

### 1. Registration with OTP
- User enters email and other details
- Clicks "Send OTP" button
- Receives 6-digit OTP via email
- Enters OTP to complete registration
- Email is automatically verified upon successful registration

### 2. Login with OTP
- User enters email and password
- Clicks "Send OTP" button
- Receives 6-digit OTP via email
- Enters OTP to complete login

### 3. Forgot Password
- User enters email
- Receives OTP via email
- Verifies OTP
- Sets new password

## OTP Details
- **Length**: 6 digits
- **Expiry**: 10 minutes
- **Type**: Numeric only
- **Storage**: MongoDB (automatically deleted after expiry)

## API Endpoints

### Registration
- `POST /api/auth/send-registration-otp` - Send OTP for registration
- `POST /api/auth/register` - Complete registration with OTP

### Login
- `POST /api/auth/send-login-otp` - Send OTP for login
- `POST /api/auth/login` - Complete login with OTP

### Password Reset
- `POST /api/auth/forgot-password` - Send OTP for password reset
- `POST /api/auth/reset-password` - Reset password with OTP

## Frontend Flow

1. **Registration**: Fill form → Send OTP → Enter OTP → Submit
2. **Login**: Enter credentials → Send OTP → Enter OTP → Login
3. **Forgot Password**: Enter email → Send OTP → Verify OTP → Set new password

## Notes

- If email is not configured, OTP will be logged to console in development
- OTPs are automatically cleaned up after expiry using MongoDB TTL index
- Each OTP can only be used once
- Users can request a new OTP if needed

