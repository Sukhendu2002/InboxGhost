import { io, Socket } from 'socket.io-client';
import { WebSocketEvent } from './types';

class WebSocketManager {
  private socket: Socket | null = null;
  private subscribers: Map<string, Set<(event: WebSocketEvent) => void>> = new Map();
  private globalCallbacks: Set<(event: WebSocketEvent) => void> = new Set();

  connect() {
    if (this.socket?.connected) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    this.socket = io(wsUrl);

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.notifyGlobalCallbacks({ type: 'CONNECTED' });
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.notifyGlobalCallbacks({ type: 'DISCONNECTED' });
    });

    this.socket.on('message', (event: WebSocketEvent) => {
      this.handleMessage(event);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onConnectionChange(callback: (event: WebSocketEvent) => void) {
    this.globalCallbacks.add(callback);
  }

  offConnectionChange(callback: (event: WebSocketEvent) => void) {
    this.globalCallbacks.delete(callback);
  }

  private notifyGlobalCallbacks(event: WebSocketEvent) {
    this.globalCallbacks.forEach(callback => callback(event));
  }

  subscribeToAddress(address: string, callback: (event: WebSocketEvent) => void) {
    if (!this.subscribers.has(address)) {
      this.subscribers.set(address, new Set());
      // Send subscribe message to server
      this.socket?.emit('message', {
        type: 'SUBSCRIBE',
        address
      } as WebSocketEvent);
    }

    this.subscribers.get(address)?.add(callback);
  }

  unsubscribeFromAddress(address: string, callback: (event: WebSocketEvent) => void) {
    const addressSubscribers = this.subscribers.get(address);
    if (addressSubscribers) {
      addressSubscribers.delete(callback);
      
      if (addressSubscribers.size === 0) {
        this.subscribers.delete(address);
        // Send unsubscribe message to server
        this.socket?.emit('message', {
          type: 'UNSUBSCRIBE',
          address
        } as WebSocketEvent);
      }
    }
  }

  private handleMessage(event: WebSocketEvent) {
    if (event.address) {
      const callbacks = this.subscribers.get(event.address);
      if (callbacks) {
        callbacks.forEach(callback => callback(event));
      }
    }
  }
}

export const wsManager = new WebSocketManager();