import { Router } from 'express';
import { EmailTester } from '../services/emailTester';
import { APIResponse } from '../types';
import { logger } from '../services/logger';

export const testRoutes = Router();

// POST /api/test/send-email - Send a test email to a disposable address
testRoutes.post('/send-email', async (req, res) => {
  try {
    const { to, from } = req.body;

    if (!to || !to.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Valid recipient email address is required'
      } as APIResponse);
    }

    const emailTester = new EmailTester();
    await emailTester.sendTestEmail(to, from);

    res.json({
      success: true,
      data: { 
        message: `Test email sent to ${to}`,
        timestamp: new Date().toISOString()
      }
    } as APIResponse);

  } catch (error) {
    logger.error('Error sending test email:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test email'
    } as APIResponse);
  }
});