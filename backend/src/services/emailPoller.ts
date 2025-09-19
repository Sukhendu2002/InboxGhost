import { MessageService } from './messageService';
import { AddressService } from './addressService';
import { logger } from './logger';
// @ts-ignore
import Imap from 'node-imap';
import { simpleParser } from 'mailparser';

export class EmailPoller {
  private isRunning = false;
  private pollInterval = 30000; // 30 seconds
  private imap: any;
  private processedUIDs = new Set<number>();

  constructor() {
    if (process.env.HOSTINGER_EMAIL && process.env.HOSTINGER_PASSWORD) {
      this.imap = new Imap({
        user: process.env.HOSTINGER_EMAIL,
        password: process.env.HOSTINGER_PASSWORD,
        host: 'imap.hostinger.com',
        port: 993,
        tls: true,
        tlsOptions: { rejectUnauthorized: false }
      });
    }
  }

  async start() {
    if (!process.env.HOSTINGER_EMAIL || !process.env.HOSTINGER_PASSWORD) {
      logger.warn('Hostinger credentials not configured, skipping email polling');
      logger.warn(`HOSTINGER_EMAIL: ${process.env.HOSTINGER_EMAIL ? 'SET' : 'NOT SET'}`);
      logger.warn(`HOSTINGER_PASSWORD: ${process.env.HOSTINGER_PASSWORD ? 'SET' : 'NOT SET'}`);
      return;
    }

    logger.info('Starting email poller...');
    logger.info(`IMAP Config: ${process.env.HOSTINGER_EMAIL} -> imap.hostinger.com:993`);
    this.isRunning = true;
    this.connectAndPoll();
  }

  private connectAndPoll() {
    if (!this.imap) {
      logger.error('IMAP client not initialized');
      return;
    }

    logger.info('Attempting IMAP connection to imap.hostinger.com:993');

    this.imap.once('ready', () => {
      logger.info('IMAP connection ready');
      this.openInbox();
    });

    this.imap.once('error', (err: any) => {
      logger.error('IMAP connection error:', err);
      logger.error('Will retry connection in 60 seconds');
      // Retry connection after 60 seconds
      setTimeout(() => this.connectAndPoll(), 60000);
    });

    this.imap.once('end', () => {
      logger.warn('IMAP connection ended');
    });

    try {
      this.imap.connect();
    } catch (error) {
      logger.error('Failed to initiate IMAP connection:', error);
    }
  }

  private openInbox() {
    this.imap.openBox('INBOX', false, (err: any, box: any) => {
      if (err) {
        logger.error('Error opening inbox:', err);
        return;
      }
      logger.info('Inbox opened successfully');
      this.poll();
    });
  }

  private async poll() {
    if (!this.isRunning) return;

    try {
      logger.debug('Polling for new emails...');
      
      // Search for unseen emails
      this.imap.search(['UNSEEN'], (err: any, results: number[]) => {
        if (err) {
          logger.error('Error searching emails:', err);
          return;
        }

        if (results.length === 0) {
          logger.debug('No new emails found');
          this.scheduleNextPoll();
          return;
        }

        logger.info(`Found ${results.length} new emails`);
        this.processEmails(results);
      });
      
    } catch (error) {
      logger.error('Error polling emails:', error);
      this.scheduleNextPoll();
    }
  }

  private processEmails(uids: number[]) {
    const fetch = this.imap.fetch(uids, { 
      bodies: '',
      markSeen: true,
      struct: true 
    });

    fetch.on('message', (msg: any, seqno: number) => {
      let buffer = '';
      let uid: number;

      msg.on('body', (stream: any) => {
        stream.on('data', (chunk: any) => {
          buffer += chunk.toString('utf8');
        });
      });

      msg.once('attributes', (attrs: any) => {
        uid = attrs.uid;
      });

      msg.once('end', async () => {
        if (this.processedUIDs.has(uid)) {
          return;
        }

        try {
          const parsed = await simpleParser(buffer);
          await this.processEmail(parsed);
          this.processedUIDs.add(uid);
        } catch (error) {
          logger.error('Error processing email:', error);
        }
      });
    });

    fetch.once('end', () => {
      logger.info('Finished processing emails');
      this.scheduleNextPoll();
    });
  }

  private scheduleNextPoll() {
    setTimeout(() => this.poll(), this.pollInterval);
  }

  stop() {
    logger.info('Stopping email poller...');
    this.isRunning = false;
  }

  private async processEmail(parsed: any) {
    try {
      // Extract recipient address
      const toAddress = Array.isArray(parsed.to)
        ? parsed.to[0]?.value?.[0]?.address
        : (parsed.to as any)?.value?.[0]?.address;

      if (!toAddress) {
        logger.error('No recipient address found in email');
        return;
      }

      // Check if address is still valid
      const isValid = await AddressService.isAddressValid(toAddress);
      if (!isValid) {
        logger.warn(`Email rejected for expired address: ${toAddress}`);
        return;
      }

      // Process attachments
      const attachments: Array<{
        filename: string;
        contentType: string;
        size: number;
        s3Key: string;
        downloadUrl: string;
      }> = [];

      if (parsed.attachments) {
        parsed.attachments.forEach((attachment: any) => {
          attachments.push({
            filename: attachment.filename || 'attachment',
            contentType: attachment.contentType || 'application/octet-stream',
            size: attachment.size || 0,
            s3Key: '', // Will be set when we implement S3 storage
            downloadUrl: '' // Will be set when we implement S3 storage
          });
        });
      }

      // Calculate email size
      const textContent = parsed.text || '';
      const htmlContent = parsed.html || '';
      const subject = parsed.subject || 'No Subject';
      const emailSize = (textContent.length + htmlContent.length + subject.length) * 2;

      // Create message object
      const message = {
        from: parsed.from?.value?.[0]?.address || 'unknown@sender.com',
        to: toAddress,
        subject: subject,
        textContent: textContent,
        htmlContent: htmlContent,
        receivedAt: parsed.date || new Date(),
        attachments: attachments,
        size: emailSize
      };

      // Store the message
      await MessageService.storeMessage(message);
      
      logger.info(`Email stored successfully for ${toAddress}`);

    } catch (error) {
      logger.error('Error processing parsed email:', error);
    }
  }

  // Method to manually process an email (for testing)
  async processTestEmail(emailData: {
    to: string;
    from: string;
    subject: string;
    text: string;
    html: string;
  }) {
    try {
      // Check if address is valid
      const isValid = await AddressService.isAddressValid(emailData.to);
      if (!isValid) {
        logger.warn(`Email rejected for invalid/expired address: ${emailData.to}`);
        return false;
      }

      // Create message object
      const message = {
        from: emailData.from,
        to: emailData.to,
        subject: emailData.subject,
        textContent: emailData.text,
        htmlContent: emailData.html,
        receivedAt: new Date(),
        attachments: [],
        size: (emailData.text.length + emailData.html.length + emailData.subject.length) * 2
      };

      // Store the message
      await MessageService.storeMessage(message);
      logger.info(`Email processed successfully for ${emailData.to}`);
      return true;

    } catch (error) {
      logger.error('Error processing email:', error);
      return false;
    }
  }
}
