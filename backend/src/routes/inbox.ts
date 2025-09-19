import { Router } from 'express';
import { MessageService } from '../services/messageService';
import { AddressService } from '../services/addressService';
import { APIResponse } from '../types';
import { logger } from '../services/logger';

export const inboxRoutes = Router();

// GET /api/v1/inbox/:address - Get messages for an address
inboxRoutes.get('/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    // Check if address exists and is valid
    const isValid = await AddressService.isAddressValid(address);
    if (!isValid) {
      return res.status(404).json({
        success: false,
        error: 'Address not found or expired'
      } as APIResponse);
    }

    const result = await MessageService.getMessages(address, page, limit);
    
    logger.info(`Inbox request for ${address}: found ${result.messages.length} messages`);

    res.json({
      success: true,
      data: result
    } as APIResponse);

  } catch (error) {
    logger.error('Error getting inbox messages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get messages'
    } as APIResponse);
  }
});

// GET /api/v1/inbox/:address/messages/:messageId - Get specific message
inboxRoutes.get('/:address/messages/:messageId', async (req, res) => {
  try {
    const { address, messageId } = req.params;

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    // Check if address exists and is valid
    const isValid = await AddressService.isAddressValid(address);
    if (!isValid) {
      return res.status(404).json({
        success: false,
        error: 'Address not found or expired'
      } as APIResponse);
    }

    const message = await MessageService.getMessage(address, messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as APIResponse);
    }

    res.json({
      success: true,
      data: { message }
    } as APIResponse);

  } catch (error) {
    logger.error('Error getting message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get message'
    } as APIResponse);
  }
});

// DELETE /api/v1/inbox/:address/messages/:messageId - Delete specific message
inboxRoutes.delete('/:address/messages/:messageId', async (req, res) => {
  try {
    const { address, messageId } = req.params;

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    // Check if address exists and is valid
    const isValid = await AddressService.isAddressValid(address);
    if (!isValid) {
      return res.status(404).json({
        success: false,
        error: 'Address not found or expired'
      } as APIResponse);
    }

    const deleted = await MessageService.deleteMessage(address, messageId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as APIResponse);
    }

    res.json({
      success: true,
      data: { deleted: true }
    } as APIResponse);

  } catch (error) {
    logger.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message'
    } as APIResponse);
  }
});

// GET /api/v1/inbox/:address/messages/:messageId/attachments/:filename - Download attachment
inboxRoutes.get('/:address/messages/:messageId/attachments/:filename', async (req, res) => {
  try {
    const { address, messageId, filename } = req.params;

    if (!address || !address.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      } as APIResponse);
    }

    // Check if address exists and is valid
    const isValid = await AddressService.isAddressValid(address);
    if (!isValid) {
      return res.status(404).json({
        success: false,
        error: 'Address not found or expired'
      } as APIResponse);
    }

    const message = await MessageService.getMessage(address, messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as APIResponse);
    }

    const attachment = message.attachments.find(att => att.filename === filename);
    
    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: 'Attachment not found'
      } as APIResponse);
    }

    // TODO: Implement S3 download
    // For now, return the download URL
    res.json({
      success: true,
      data: { downloadUrl: attachment.downloadUrl }
    } as APIResponse);

  } catch (error) {
    logger.error('Error getting attachment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get attachment'
    } as APIResponse);
  }
});