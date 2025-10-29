// email.service.ts
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: this.configService.get('SMTP_SECURE') === 'true',
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
      tls: {
        rejectUnauthorized: false
      },
      // Additional settings for better reliability
      connectionTimeout: 60000,
      greetingTimeout: 30000,
      socketTimeout: 60000,
    });
  }

  async send2FACode(email: string, code: string, firstName: string) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Your Verification Code</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .code-box { 
              background: #f8f9fa; 
              border: 2px solid #e9ecef; 
              border-radius: 8px; 
              padding: 20px; 
              text-align: center; 
              margin: 20px 0; 
            }
            .code { 
              font-size: 32px; 
              font-weight: bold; 
              letter-spacing: 4px; 
              color: #495057;
              font-family: 'Courier New', monospace;
            }
            .warning { 
              color: #dc3545; 
              font-size: 14px; 
              margin-top: 20px; 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Hi ${firstName},</h2>
            <p>You've requested a verification code to access your account. Please enter the code below:</p>
            
            <div class="code-box">
              <div class="code">${code}</div>
            </div>
            
            <p>This code will expire in 10 minutes for security reasons.</p>
            
            <div class="warning">
              <strong>Security Notice:</strong> If you didn't request this code, please ignore this email and consider changing your password.
            </div>
            
            <p>Best regards,<br>Your App Team</p>
          </div>
        </body>
      </html>
    `;

    await this.transporter.sendMail({
      from: this.configService.get('SMTP_FROM'),
      to: email,
      subject: `Your verification code: ${code}`,
      html,
    });
  }
}
