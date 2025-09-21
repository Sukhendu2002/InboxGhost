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
