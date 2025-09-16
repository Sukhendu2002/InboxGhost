import { Server, Socket } from 'socket.io';
import { logger } from './logger';
import { WebSocketEvent } from '../types';

const activeConnections = new Map<string, Set<string>>();

export function setupWebSocket(io: Server) {
  io.on('connection', (socket: Socket) => {
    logger.info(`Client connected: ${socket.id}`);
    
    // Send connection confirmation
    socket.emit('message', {
      type: 'CONNECTED',
      timestamp: new Date().toISOString()
    } as WebSocketEvent);

    socket.on('message', (event: WebSocketEvent) => {
      handleWebSocketMessage(socket, event);
    });

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
      // Clean up subscriptions
      for (const [address, sockets] of activeConnections.entries()) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          activeConnections.delete(address);
        }
      }
    });
  });
}

function handleWebSocketMessage(socket: Socket, event: WebSocketEvent) {
  switch (event.type) {
    case 'SUBSCRIBE':
      if (event.address) {
        if (!activeConnections.has(event.address)) {
          activeConnections.set(event.address, new Set());
        }
        activeConnections.get(event.address)?.add(socket.id);
        logger.info(`Socket ${socket.id} subscribed to ${event.address}`);
      }
      break;

    case 'UNSUBSCRIBE':
      if (event.address) {
        activeConnections.get(event.address)?.delete(socket.id);
        if (activeConnections.get(event.address)?.size === 0) {
          activeConnections.delete(event.address);
        }
        logger.info(`Socket ${socket.id} unsubscribed from ${event.address}`);
      }
      break;

    default:
      logger.warn(`Unknown WebSocket event type: ${event.type}`);
  }
}

export function broadcastToAddress(address: string, event: WebSocketEvent) {
  const sockets = activeConnections.get(address);
  if (sockets && sockets.size > 0) {
    sockets.forEach(socketId => {
      const socket = global.io?.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('message', event);
      }
    });
    logger.info(`Broadcasted event to ${sockets.size} clients for address ${address}`);
  }
}