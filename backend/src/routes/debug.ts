import { Router } from 'express';
import { logger } from '../services/logger';

export const debugRoutes = Router();

// Manual email check endpoint
debugRoutes.post('/check-emails', async (req, res) => {
  try {
    logger.info('Manual email check triggered via API');
    
    // Import EmailPoller dynamically to avoid circular imports
    const { EmailPoller } = await import('../services/emailPoller');
    
    // Create a temporary poller instance for manual check
    const poller = new EmailPoller();
    
    // Try to manually process a test email
    const testEmail = {
      to: 'test@inboxghost.email',
      from: 'debug@test.com',
      subject: 'Debug Test Email',
      text: 'This is a test email for debugging',
      html: '<p>This is a test email for debugging</p>'
    };
    
    await poller.processTestEmail(testEmail);
    
    res.json({
      success: true,
      message: 'Manual email check completed',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Manual email check failed:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// IMAP status endpoint
debugRoutes.get('/imap-status', async (req, res) => {
  try {
    const imapConfig = {
      host: 'imap.hostinger.com',
      port: 993,
      user: process.env.HOSTINGER_EMAIL || 'NOT SET',
      passwordSet: !!process.env.HOSTINGER_PASSWORD
    };
    
    res.json({
      success: true,
      config: imapConfig,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});
