class EmailService {
  constructor() {
    // Simple console logging
    this.logger = {
      info: console.log,
      warn: console.warn,
      error: console.error
    };
  }

  // Mock email sending method
  async sendEmail(to, subject, html, attachments = []) {
    try {
      this.logger.info('Mock Email Sent', {
        to,
        subject,
        html,
        attachments
      });

      return {
        messageId: `mock-email-${Date.now()}`,
        accepted: [to],
        rejected: []
      };
    } catch (error) {
      this.logger.error('Mock Email Error', { error });
      throw error;
    }
  }

  // Send email with retry mechanism
  async sendWithRetry(mailOptions, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.sendEmail(
          mailOptions.to, 
          mailOptions.subject, 
          mailOptions.html, 
          mailOptions.attachments
        );
      } catch (error) {
        this.logger.warn(`Email send attempt ${attempt} failed`, { error });
        
        if (attempt === maxRetries) {
          throw error;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // Send welcome email
  async sendWelcomeEmail(user) {
    const subject = 'Welcome to RealtyConnect!';
    const html = `
      <h1>Welcome to RealtyConnect, ${user.username}!</h1>
      <p>Thank you for joining our platform. We're excited to help you find your perfect property!</p>
      <p>Get started by:</p>
      <ul>
        <li>Completing your profile</li>
        <li>Setting your property preferences</li>
        <li>Browsing available properties</li>
      </ul>
      <p>If you have any questions, feel free to contact our support team.</p>
    `;

    return this.sendWithRetry({ to: user.email, subject, html });
  }

  // Send property inquiry email
  async sendPropertyInquiryEmail(inquiry) {
    const subject = `New Property Inquiry - ${inquiry.property.title}`;
    const html = `
      <h2>New Property Inquiry</h2>
      <p><strong>Property:</strong> ${inquiry.property.title}</p>
      <p><strong>From:</strong> ${inquiry.user.username}</p>
      <p><strong>Message:</strong></p>
      <p>${inquiry.message}</p>
      <p>Please respond to this inquiry through your RealtyConnect dashboard.</p>
    `;

    return this.sendWithRetry({ 
      to: inquiry.property.owner.email, 
      subject, 
      html 
    });
  }

  // Send subscription confirmation email
  async sendSubscriptionEmail(user, subscription) {
    const subject = 'Subscription Confirmation - RealtyConnect';
    const html = `
      <h2>Subscription Confirmation</h2>
      <p>Thank you for subscribing to RealtyConnect!</p>
      <p><strong>Plan:</strong> ${subscription.tier}</p>
      <p><strong>Duration:</strong> ${subscription.duration}</p>
      <p><strong>Amount:</strong> ${subscription.amount} ${subscription.currency}</p>
      <p>Your subscription is now active. Enjoy all the premium features!</p>
    `;

    return this.sendWithRetry({ to: user.email, subject, html });
  }

  // Email templates
  generatePropertyVerificationEmail(propertyTitle, status) {
    return `
      <h1>Property Verification Update</h1>
      <p>Your property "${propertyTitle}" has been ${status}.</p>
    `;
  }

  generatePaymentConfirmationEmail(amount, date) {
    return `
      <h1>Payment Confirmation</h1>
      <p>Your payment of $${amount} was received on ${date}.</p>
    `;
  }

  // Verify email configuration
  async verifyTransport() {
    try {
      this.logger.info('Mock Email Transporter is ready');
      return true;
    } catch (error) {
      this.logger.error('Mock Email Transporter verification failed', { 
        error: error.message 
      });
      return false;
    }
  }

  // Generate verification email template
  generateVerificationEmail(username, verificationLink) {
    return `
      <html>
        <body>
          <h2>Verify Your RealtyConnect Account</h2>
          <p>Hello ${username},</p>
          <p>Click the link below to verify your account:</p>
          <a href="${verificationLink}">Verify Account</a>
          <p>If you didn't create an account, please ignore this email.</p>
        </body>
      </html>
    `;
  }

  // Generate password reset email template
  generatePasswordResetEmail(username, resetLink) {
    return `
      <html>
        <body>
          <h2>Password Reset for RealtyConnect</h2>
          <p>Hello ${username},</p>
          <p>Click the link below to reset your password:</p>
          <a href="${resetLink}">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
        </body>
      </html>
    `;
  }
}

module.exports = new EmailService();
