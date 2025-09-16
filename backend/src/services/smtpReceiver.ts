import { SMTPServer, SMTPServerDataStream, SMTPServerAddress, SMTPServerSession } from 'smtp-server';
import { simpleParser } from 'mailparser';
import { MessageService } from './messageService';
import { AddressService } from './addressService';
import { broadcastToAddress } from './websocket';
import { logger } from './logger';
import { EmailMessage, MessageSummary } from '../types';

export class SMTPReceiver {
  private server: SMTPServer;

  constructor() {
    this.server = new SMTPServer({
      secure: false,
      authOptional: true,
      onData: this.handleEmailData.bind(this),
      onRcptTo: this.handleRecipient.bind(this),
      logger: false
    });
  }

  start(port: number = 2525) {
    this.server.listen(port, () => {
      logger.info(`SMTP server listening on port ${port}`);
    });
  }

  stop() {
    this.server.close(() => {
      logger.info('SMTP server stopped');
    });
  }

  private async handleRecipient(address: SMTPServerAddress, session: SMTPServerSession, callback: (err?: Error) => void) {
    const emailAddress = address.address.toLowerCase();
    logger.info(`Checking recipient: ${emailAddress}`);

    // Check if the address exists and is valid
    const isValid = await AddressService.isAddressValid(emailAddress);
    
    if (!isValid) {
      logger.warn(`Rejected email for invalid address: ${emailAddress}`);
      return callback(new Error('Mailbox does not exist'));
    }

    callback();
  }

  private async handleEmailData(stream: SMTPServerDataStream, session: SMTPServerSession, callback: (err?: Error) => void) {
    try {
      logger.info('Processing incoming email...');
      
      // Parse the email
      const parsed = await simpleParser(stream);
      
      // Extract recipient address
      const toAddress = Array.isArray(parsed.to) 
        ? parsed.to[0]?.value?.[0]?.address 
        : (parsed.to as any)?.value?.[0]?.address;

      if (!toAddress) {
        logger.error('No recipient address found in email');
        return callback(new Error('Invalid recipient'));
      }

      // Check if address is still valid
      const isValid = await AddressService.isAddressValid(toAddress);
      if (!isValid) {
        logger.warn(`Email rejected for expired address: ${toAddress}`);
        return callback(new Error('Address expired'));
      }

      // Create email message object
      const emailMessage: Omit<EmailMessage, 'id'> = {
        from: parsed.from?.value[0]?.address || 'unknown@sender.com',
        to: toAddress,
        subject: parsed.subject || '(No subject)',
        textContent: parsed.text || '',
        htmlContent: parsed.html || '',
        receivedAt: new Date(),
        attachments: (parsed.attachments && Array.isArray(parsed.attachments)) ? parsed.attachments.map((att: any) => ({
          filename: att.filename || 'attachment',
          contentType: att.contentType || 'application/octet-stream',
          size: att.size || 0,
          s3Key: '', // TODO: Implement S3 storage
          downloadUrl: '' // TODO: Generate download URL
        })) : [],
        size: stream.sizeExceeded ? 0 : ((typeof parsed.text === 'string' ? parsed.text.length : 0) + (typeof parsed.html === 'string' ? parsed.html.length : 0))
      };

      // Store the message
      const messageId = await MessageService.storeMessage(emailMessage);
      
      // Increment message count for the address
      await AddressService.incrementMessageCount(toAddress);

      // Create message summary for WebSocket broadcast
      const messageSummary: MessageSummary = {
        id: messageId,
        from: emailMessage.from,
        subject: emailMessage.subject,
        receivedAt: emailMessage.receivedAt.toISOString(),
        hasAttachments: emailMessage.attachments.length > 0
      };

      // Broadcast to connected clients
      broadcastToAddress(toAddress, {
        type: 'NEW_MESSAGE',
        address: toAddress,
        message: messageSummary
      });

      logger.info(`Email processed successfully for ${toAddress}, message ID: ${messageId}`);
      callback();

    } catch (error) {
      logger.error('Error processing email:', error);
      callback(error instanceof Error ? error : new Error('Unknown error'));
    }
  }
}