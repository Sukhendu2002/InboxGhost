'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { EmailGenerator } from '@/components/EmailGenerator';
import { MessageList } from '@/components/MessageList';
import { MessageViewer } from '@/components/MessageViewer';
import { StructuredData } from '@/components/StructuredData';
import { Badge } from '@/components/ui/badge';
import { Ghost, Wifi, WifiOff } from 'lucide-react';
import { useInboxStore } from '@/lib/store';
import { wsManager } from '@/lib/websocket';
import { WebSocketEvent } from '@/lib/types';
import { toast } from 'sonner';

export default function Home() {
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const { 
    currentAddress, 
    currentAddressExpiresAt,
    messages, 
    isConnected, 
    setCurrentAddress, 
    addMessage, 
    setConnected,
    clearInbox,
    isAddressExpired
  } = useInboxStore();

  useEffect(() => {
    // Check if stored address has expired
    if (currentAddress && isAddressExpired()) {
      toast.error('Your email address has expired');
      clearInbox();
    }

    // Initialize WebSocket connection
    wsManager.connect();
    
    // Listen for connection status changes
    const handleConnectionChange = (event: WebSocketEvent) => {
      if (event.type === 'CONNECTED') {
        setConnected(true);
      } else if (event.type === 'DISCONNECTED') {
        setConnected(false);
      }
    };
    
    wsManager.onConnectionChange(handleConnectionChange);
    
    return () => {
      wsManager.offConnectionChange(handleConnectionChange);
      wsManager.disconnect();
    };
  }, [setConnected, currentAddress, isAddressExpired, clearInbox]);

  useEffect(() => {
    if (currentAddress) {
      const handleWebSocketEvent = (event: WebSocketEvent) => {
        switch (event.type) {
          case 'CONNECTED':
            setConnected(true);
            break;
          case 'NEW_MESSAGE':
            if (event.message) {
              addMessage(event.message);
              toast.success(`New message from ${event.message.from}`);
            }
            break;
          case 'ADDRESS_EXPIRED':
            toast.error('Your email address has expired');
            clearInbox();
            break;
        }
      };

      wsManager.subscribeToAddress(currentAddress, handleWebSocketEvent);

      return () => {
        wsManager.unsubscribeFromAddress(currentAddress, handleWebSocketEvent);
      };
    }
  }, [currentAddress, addMessage, setConnected, clearInbox]);

  const handleAddressGenerated = (address: string, expiresAt: string) => {
    setCurrentAddress(address, expiresAt);
    setSelectedMessageId(null);
  };

  const handleMessageSelect = (messageId: string) => {
    setSelectedMessageId(messageId);
  };

  return (
    <>
      <StructuredData />
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
        <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Ghost className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">InboxGhost</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-4">
            Free temporary email addresses for privacy protection
          </p>
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h2 className="text-lg font-semibold mb-2">Why Use InboxGhost?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div>
                <strong>🛡️ Privacy Protection:</strong> Keep your real email safe from spam and data breaches
              </div>
              <div>
                <strong>⚡ Instant Generation:</strong> Create temporary email addresses in seconds
              </div>
              <div>
                <strong>🔄 Auto-Expiring:</strong> Messages automatically delete after expiration
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4">
            <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center gap-1">
              {isConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Email Generator */}
          <EmailGenerator 
            onAddressGenerated={handleAddressGenerated}
            currentAddress={currentAddress}
            expiresAt={currentAddressExpiresAt}
          />

          {/* Inbox Section */}
          {currentAddress && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Message List */}
              <div className="space-y-4">
                <MessageList
                  address={currentAddress}
                  messages={messages}
                  onMessageSelect={handleMessageSelect}
                  selectedMessageId={selectedMessageId}
                />
              </div>

              {/* Message Viewer */}
              <div className="space-y-4">
                {selectedMessageId ? (
                  <MessageViewer
                    address={currentAddress}
                    messageId={selectedMessageId}
                  />
                ) : (
                  <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted rounded-lg">
                    <p className="text-muted-foreground">Select a message to view its content</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SEO Information Content */}
        <div className="mt-16 space-y-12">
          {/* Main Information Section */}
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-4">Why Use Temporary Email Addresses?</h2>
              <p className="text-lg text-muted-foreground">
                Protect your privacy and keep your primary inbox clean with disposable email addresses
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              <div className="text-center p-6 rounded-lg bg-muted/30">
                <div className="text-4xl mb-4">🛡️</div>
                <h3 className="text-xl font-semibold mb-3">Privacy Protection</h3>
                <p className="text-muted-foreground">
                  Keep your real email address private when signing up for services, newsletters, or online accounts. Prevent spam and protect your personal information from data breaches.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-muted/30">
                <div className="text-4xl mb-4">⚡</div>
                <h3 className="text-xl font-semibold mb-3">Instant Generation</h3>
                <p className="text-muted-foreground">
                  Generate unlimited temporary email addresses instantly without registration. Perfect for one-time signups, email verification, and testing purposes.
                </p>
              </div>

              <div className="text-center p-6 rounded-lg bg-muted/30">
                <div className="text-4xl mb-4">🔄</div>
                <h3 className="text-xl font-semibold mb-3">Auto-Expiring</h3>
                <p className="text-muted-foreground">
                  Messages automatically expire after a set time, ensuring your temporary inbox stays clean and your data doesn&apos;t persist longer than needed.
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Information */}
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="prose prose-neutral dark:prose-invert max-w-none">
              <h3 className="text-2xl font-bold mb-4">What is a Temporary Email Service?</h3>
              <p className="text-muted-foreground mb-6">
                A temporary email service, also known as disposable email, fake email, or temp mail, provides you with a temporary email address that you can use instead of your real email address. These disposable email addresses are perfect for situations where you need an email address but don&apos;t want to use your personal one.
              </p>

              <h3 className="text-2xl font-bold mb-4">Common Use Cases for Disposable Email</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h4 className="text-lg font-semibold mb-2">🔐 Account Verification</h4>
                  <p className="text-muted-foreground text-sm">
                    Use temporary emails for account verification when signing up for new services, social media platforms, or online tools.
                  </p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-2">📧 Newsletter Subscriptions</h4>
                  <p className="text-muted-foreground text-sm">
                    Subscribe to newsletters or promotional emails without cluttering your primary inbox or risking spam.
                  </p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-2">🧪 Testing & Development</h4>
                  <p className="text-muted-foreground text-sm">
                    Perfect for developers testing email functionality, form submissions, or automated email workflows.
                  </p>
                </div>
                <div>
                  <h4 className="text-lg font-semibold mb-2">🛒 Online Shopping</h4>
                  <p className="text-muted-foreground text-sm">
                    Use for one-time purchases or when you&apos;re unsure about a website&apos;s trustworthiness and privacy practices.
                  </p>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-4">Benefits of Using InboxGhost</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="text-green-500 mt-1">✓</div>
                  <div>
                    <strong>No Registration Required:</strong> Start using temporary email addresses immediately without creating an account or providing personal information.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-500 mt-1">✓</div>
                  <div>
                    <strong>Real-time Message Delivery:</strong> Receive emails instantly with our real-time WebSocket connection for immediate notifications.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-500 mt-1">✓</div>
                  <div>
                    <strong>Custom Aliases:</strong> Create personalized temporary email addresses with custom aliases for better organization.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-500 mt-1">✓</div>
                  <div>
                    <strong>Attachment Support:</strong> Receive and download attachments from emails sent to your temporary address.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-green-500 mt-1">✓</div>
                  <div>
                    <strong>Mobile Friendly:</strong> Access your temporary inbox from any device with our responsive web interface.
                  </div>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-4">Privacy and Security</h3>
              <p className="text-muted-foreground mb-4">
                Your privacy is our top priority. InboxGhost operates with a privacy-first approach, ensuring that your temporary email usage cannot be traced back to you. We don&apos;t store personal information, track users, or sell data to third parties. All temporary email addresses and their messages are automatically deleted after expiration.
              </p>

              <div className="bg-muted/50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold mb-3">🔒 Security Features</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• End-to-end encrypted message transmission</li>
                  <li>• Automatic data deletion after expiration</li>
                  <li>• No user tracking or analytics cookies</li>
                  <li>• Secure HTTPS connection for all communications</li>
                  <li>• No logs of email content or user activity</li>
                </ul>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">How long do temporary emails last?</h4>
                  <p className="text-sm text-muted-foreground">
                    Temporary email addresses typically expire after 1 hour, but you can generate new ones instantly as needed.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Can I send emails from temporary addresses?</h4>
                  <p className="text-sm text-muted-foreground">
                    No, temporary email addresses are designed for receiving emails only. They cannot be used to send outgoing messages.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Is there a limit on emails received?</h4>
                  <p className="text-sm text-muted-foreground">
                    Each temporary email address can receive multiple emails during its active period without any specific limits.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Are temporary emails secure?</h4>
                  <p className="text-sm text-muted-foreground">
                    Yes, all communications are encrypted and temporary emails are automatically deleted after expiration for maximum security.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Can I use custom domains?</h4>
                  <p className="text-sm text-muted-foreground">
                    Currently, we provide temporary emails with our standard domain, but you can create custom aliases for personalization.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Do you store my emails?</h4>
                  <p className="text-sm text-muted-foreground">
                    No, all emails are automatically deleted when the temporary address expires. We prioritize your privacy and data security.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground">
          <p className="mb-4">
            InboxGhost - Temporary email addresses that protect your privacy.
            <br />
            No registration required. Messages auto-expire.
          </p>
          <div className="flex justify-center gap-6 mb-4">
            <Link href="/about" className="hover:text-primary transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors">
              Terms of Service
            </Link>
          </div>
          <p className="text-xs">
            © 2025 InboxGhost. All rights reserved.
          </p>
        </footer>
        </div>
      </div>
    </>
  );
}
