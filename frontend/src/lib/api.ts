import { APIResponse, AddressMetadata, MessageSummary, EmailMessage } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export class ApiClient {
  static async generateAddress(ttl?: number, customAlias?: string): Promise<{ address: string; expiresAt: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/address`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ttl, customAlias }),
        mode: 'cors',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: APIResponse<{ address: string; expiresAt: string }> = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to generate address');
      }

      return result.data!;
    } catch (error) {
      console.error('API Error:', error);
      throw new Error(`Failed to generate address: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async getAddressInfo(address: string): Promise<AddressMetadata> {
    const response = await fetch(`${API_BASE_URL}/address/${encodeURIComponent(address)}/info`);
    const result: APIResponse<AddressMetadata> = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get address info');
    }

    return result.data!;
  }

  static async deleteAddress(address: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/address/${encodeURIComponent(address)}`, {
      method: 'DELETE',
    });

    const result: APIResponse<void> = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete address');
    }
  }

  static async getMessages(address: string, page: number = 1, limit: number = 20): Promise<{ messages: MessageSummary[]; hasMore: boolean }> {
    try {
      console.log(`Fetching messages for: ${address}`);
      const response = await fetch(`${API_BASE_URL}/inbox/${encodeURIComponent(address)}?page=${page}&limit=${limit}`, {
        mode: 'cors',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: APIResponse<{ messages: MessageSummary[]; hasMore: boolean }> = await response.json();
      console.log('API Response:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to get messages');
      }

      return result.data!;
    } catch (error) {
      console.error('getMessages error:', error);
      throw error;
    }
  }

  static async getMessage(address: string, messageId: string): Promise<EmailMessage> {
    const response = await fetch(`${API_BASE_URL}/inbox/${encodeURIComponent(address)}/messages/${messageId}`);
    const result: APIResponse<{ message: EmailMessage }> = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to get message');
    }

    return result.data!.message;
  }

  static async deleteMessage(address: string, messageId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/inbox/${encodeURIComponent(address)}/messages/${messageId}`, {
      method: 'DELETE',
    });

    const result: APIResponse<void> = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete message');
    }
  }
}