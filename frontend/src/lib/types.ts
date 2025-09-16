export interface AddressMetadata {
  address: string;
  createdAt: string;
  expiresAt: string;
  messageCount: number;
  maxMessages: number;
  isPremium: boolean;
  customAlias?: string;
}

export interface EmailMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  textContent: string;
  htmlContent: string;
  receivedAt: string;
  attachments: Attachment[];
  size: number;
}

export interface Attachment {
  filename: string;
  contentType: string;
  size: number;
  s3Key: string;
  downloadUrl: string;
}

export interface MessageSummary {
  id: string;
  from: string;
  subject: string;
  receivedAt: string;
  hasAttachments: boolean;
}

export interface WebSocketEvent {
  type: 'SUBSCRIBE' | 'UNSUBSCRIBE' | 'NEW_MESSAGE' | 'ADDRESS_EXPIRED' | 'CONNECTED' | 'DISCONNECTED';
  address?: string;
  message?: MessageSummary;
  timestamp?: string;
}

export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}