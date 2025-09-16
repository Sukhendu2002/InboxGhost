import { Router } from 'express';
import { AddressService } from '../services/addressService';
import { APIResponse } from '../types';
import { logger } from '../services/logger';

export const addressRoutes = Router();

// Rate limiting map (in production, use Redis or proper rate limiting middleware)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 5; // 5 requests per minute per IP

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(ip);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (userLimit.count >= RATE_LIMIT_MAX) {
    return false;
  }

  userLimit.count++;
  return true;
}

// POST /api/v1/address - Generate new disposable email address
addressRoutes.post('/', async (req, res) => {
  try {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    
    // Rate limiting
    if (!checkRateLimit(clientIP)) {
      return res.status(429).json({
        success: false,
        error: 'Rate limit exceeded. Maximum 5 addresses per minute.'
      } as APIResponse);
    }

    const { ttl, customAlias } = req.body;

    // Validate TTL
    if (ttl && (ttl < 0.1 || ttl > 24)) {
      return res.status(400).json({
        success: false,
        error: 'TTL must be between 0.1 and 24 hours'
      } as APIResponse);
    }

    // Validate custom alias
    if (customAlias) {
      if (!/^[a-zA-Z0-9-]{3,20}$/.test(customAlias)) {
        return res.status(400).json({
          success: false,
          error: 'Custom alias must be 3-20 characters, alphanumeric and hyphens only'
        } as APIResponse);
      }

      // Check if alias is already taken
      const existingAddress = await AddressService.getAddressInfo(`${customAlias}@${process.env.EMAIL_DOMAIN || 'inboxghost.com'}`);
      if (existingAddress) {
        return res.status(409).json({
          success: false,
          error: 'Custom alias is already taken'
        } as APIResponse);
      }
    }

    const addressMetadata = await AddressService.generateAddress(ttl, customAlias);

    res.json({
      success: true,
      data: {
        address: addressMetadata.address,
        expiresAt: addressMetadata.expiresAt.toISOString(),
        qrCode: null // TODO: Implement QR code generation
      }
    } as APIResponse);

  } catch (error) {
    logger.error('Error generating address:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate address'
    } as APIResponse);
  }
});

// GET /api/v1/address/:address/info - Get address information
addressRoutes.get('/:address/info', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    const addressInfo = await AddressService.getAddressInfo(address);
    
    if (!addressInfo) {
      return res.status(404).json({
        success: false,
        error: 'Address not found or expired'
      } as APIResponse);
    }

    res.json({
      success: true,
      data: {
        address: addressInfo.address,
        expiresAt: addressInfo.expiresAt,
        messageCount: addressInfo.messageCount
      }
    } as APIResponse);

  } catch (error) {
    logger.error('Error getting address info:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get address information'
    } as APIResponse);
  }
});

// DELETE /api/v1/address/:address - Delete address and all messages
addressRoutes.delete('/:address', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    const deleted = await AddressService.deleteAddress(address);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Address not found'
      } as APIResponse);
    }

    res.json({
      success: true,
      data: { deleted: true }
    } as APIResponse);

  } catch (error) {
    logger.error('Error deleting address:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete address'
    } as APIResponse);
  }
});