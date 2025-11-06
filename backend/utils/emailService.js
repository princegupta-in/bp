import nodemailer from 'nodemailer';
import 'dotenv/config';

// Create transporter
const createTransporter = () => {
  // For development, use Gmail or other SMTP service
  // For production, use a service like SendGrid, AWS SES, etc.
  
  const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // Use App Password for Gmail
    }
  });

  return transporter;
};

// Send OTP email
export const sendOTPEmail = async (email, otpCode, type = 'registration') => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('Email credentials not configured. OTP:', otpCode);
      // In development, you might want to log the OTP instead of sending
      return { success: true, message: 'OTP logged to console (email not configured)' };
    }

    const transporter = createTransporter();
    
    let subject, html;
    
    switch (type) {
      case 'registration':
        subject = 'Verify Your Email - BP Monitor AI';
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Welcome to BP Monitor AI</h2>
            <p>Thank you for registering! Please use the following OTP to verify your email address:</p>
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
              <h1 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 8px;">${otpCode}</h1>
            </div>
            <p>This OTP will expire in 10 minutes.</p>
            <p style="color: #6b7280; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          </div>
        `;
        break;
      case 'login':
        subject = 'Login Verification - BP Monitor AI';
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Login Verification</h2>
            <p>Please use the following OTP to complete your login:</p>
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
              <h1 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 8px;">${otpCode}</h1>
            </div>
            <p>This OTP will expire in 10 minutes.</p>
            <p style="color: #6b7280; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          </div>
        `;
        break;
      case 'forgot-password':
        subject = 'Reset Your Password - BP Monitor AI';
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Password Reset Request</h2>
            <p>You requested to reset your password. Please use the following OTP to verify your identity:</p>
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
              <h1 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 8px;">${otpCode}</h1>
            </div>
            <p>This OTP will expire in 10 minutes.</p>
            <p style="color: #6b7280; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          </div>
        `;
        break;
      default:
        subject = 'Verification Code - BP Monitor AI';
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Verification Code</h2>
            <p>Your verification code is:</p>
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
              <h1 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 8px;">${otpCode}</h1>
            </div>
            <p>This code will expire in 10 minutes.</p>
          </div>
        `;
    }

    const info = await transporter.sendMail({
      from: `"BP Monitor AI" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message };
  }
};

// Generate random 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

