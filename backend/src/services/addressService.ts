import { nanoid } from 'nanoid';
import { redisClient } from '../index';
import { AddressMetadata } from '../types';
import { logger } from './logger';

const DOMAIN = process.env.EMAIL_DOMAIN || 'inboxghost.com';
const DEFAULT_TTL_HOURS = 1;
const MAX_MESSAGES_PER_INBOX = 50;

export class AddressService {
  static async generateAddress(ttl?: number, customAlias?: string): Promise<AddressMetadata> {
    const addressId = customAlias || nanoid(8);
    const address = `${addressId}@${DOMAIN}`.toLowerCase();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (ttl || DEFAULT_TTL_HOURS) * 60 * 60 * 1000);

    const metadata: AddressMetadata = {
      address,
      createdAt: now,
      expiresAt,
      messageCount: 0,
      maxMessages: MAX_MESSAGES_PER_INBOX,
      isPremium: false,
      customAlias
    };

    // Store in Redis with TTL
    const ttlSeconds = Math.floor((expiresAt.getTime() - now.getTime()) / 1000);
    await redisClient.setEx(
      `address:${address}`,
      ttlSeconds,
      JSON.stringify(metadata)
    );

    logger.info(`Generated new address: ${address}, expires at: ${expiresAt}`);
    return metadata;
  }

  static async getAddressInfo(address: string): Promise<AddressMetadata | null> {
    try {
      const data = await redisClient.get(`address:${address}`);
      if (!data) return null;

      return JSON.parse(data) as AddressMetadata;
    } catch (error) {
      logger.error(`Error getting address info for ${address}:`, error);
      return null;
    }
  }

  static async deleteAddress(address: string): Promise<boolean> {
    try {
      // Delete address metadata
      await redisClient.del(`address:${address}`);
      
      // Delete all messages for this address
      const messageKeys = await redisClient.keys(`message:${address}:*`);
      if (messageKeys.length > 0) {
        await redisClient.del(messageKeys);
      }

      logger.info(`Deleted address: ${address}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting address ${address}:`, error);
      return false;
    }
  }

  static async isAddressValid(address: string): Promise<boolean> {
    try {
      const normalizedAddress = address.toLowerCase();
      const addressData = await redisClient.get(`address:${normalizedAddress}`);
      if (!addressData) {
        return false;
      }

      const metadata: AddressMetadata = JSON.parse(addressData);
      const now = new Date();
      
      // Check if address has expired
      if (now > new Date(metadata.expiresAt)) {
        // Clean up expired address
        await this.deleteAddress(normalizedAddress);
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Error validating address:', error);
      return false;
    }
  }

  static async incrementMessageCount(address: string): Promise<boolean> {
    try {
      const normalizedAddress = address.toLowerCase();
      const info = await this.getAddressInfo(normalizedAddress);
      if (!info) return false;

      info.messageCount += 1;
      
      // Update in Redis
      const ttl = await redisClient.ttl(`address:${normalizedAddress}`);
      await redisClient.setEx(
        `address:${normalizedAddress}`,
        ttl > 0 ? ttl : 3600, // Default 1 hour if TTL is not set
        JSON.stringify(info)
      );

      return true;
    } catch (error) {
      logger.error(`Error incrementing message count for ${address}:`, error);
      return false;
    }
  }
}