import { Router } from 'express';
import { redisClient } from '../index';
import { APIResponse } from '../types';

export const healthRoutes = Router();

// GET /api/health - Health check endpoint
healthRoutes.get('/health', async (req, res) => {
  try {
    // Check Redis connection
    await redisClient.ping();
    
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        services: {
          redis: 'connected'
        }
      }
    } as APIResponse);
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'Service unavailable',
      data: {
        status: 'error',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        services: {
          redis: 'disconnected'
        }
      }
    } as APIResponse);
  }
});

// GET /api/stats - Basic statistics
healthRoutes.get('/stats', async (req, res) => {
  try {
    // Get basic stats from Redis
    const keys = await redisClient.keys('address:*');
    const messageKeys = await redisClient.keys('message:*');
    
    res.json({
      success: true,
      data: {
        activeAddresses: keys.length,
        messagesProcessed: messageKeys.length
      }
    } as APIResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get statistics'
    } as APIResponse);
  }
});