import { redisClient } from '../index';
import { EmailMessage, MessageSummary } from '../types';
import { logger } from './logger';
import { nanoid } from 'nanoid';

export class MessageService {
  static async storeMessage(message: Omit<EmailMessage, 'id'>): Promise<string> {
    try {
      const messageId = nanoid();
      const fullMessage: EmailMessage = {
        ...message,
        id: messageId
      };

      // Store message in Redis
      await redisClient.setEx(
        `message:${message.to}:${messageId}`,
        24 * 60 * 60, // 24 hours TTL
        JSON.stringify(fullMessage)
      );

      // Add to message list for the address
      await redisClient.lPush(`messages:${message.to}`, messageId);
      
      // Trim list to max 50 messages
      await redisClient.lTrim(`messages:${message.to}`, 0, 49);

      logger.info(`Stored message ${messageId} for address ${message.to}`);
      return messageId;
    } catch (error) {
      logger.error('Error storing message:', error);
      throw error;
    }
  }

  static async getMessages(address: string, page: number = 1, limit: number = 20): Promise<{ messages: MessageSummary[]; hasMore: boolean }> {
    try {
      const start = (page - 1) * limit;
      const end = start + limit - 1;

      const messageIds = await redisClient.lRange(`messages:${address}`, start, end);
      const messages: MessageSummary[] = [];

      for (const messageId of messageIds) {
        const messageData = await redisClient.get(`message:${address}:${messageId}`);
        if (messageData) {
          const message: EmailMessage = JSON.parse(messageData);
          messages.push({
            id: message.id,
            from: message.from,
            subject: message.subject,
            receivedAt: new Date(message.receivedAt).toISOString(),
            hasAttachments: message.attachments.length > 0
          });
        }
      }

      // Check if there are more messages
      const totalMessages = await redisClient.lLen(`messages:${address}`);
      const hasMore = totalMessages > (page * limit);

      return { messages, hasMore };
    } catch (error) {
      logger.error(`Error getting messages for ${address}:`, error);
      return { messages: [], hasMore: false };
    }
  }

  static async getMessage(address: string, messageId: string): Promise<EmailMessage | null> {
    try {
      const messageData = await redisClient.get(`message:${address}:${messageId}`);
      if (!messageData) return null;

      return JSON.parse(messageData) as EmailMessage;
    } catch (error) {
      logger.error(`Error getting message ${messageId} for ${address}:`, error);
      return null;
    }
  }

  static async deleteMessage(address: string, messageId: string): Promise<boolean> {
    try {
      // Remove from message data
      await redisClient.del(`message:${address}:${messageId}`);
      
      // Remove from message list
      await redisClient.lRem(`messages:${address}`, 0, messageId);

      logger.info(`Deleted message ${messageId} for address ${address}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting message ${messageId} for ${address}:`, error);
      return false;
    }
  }
}