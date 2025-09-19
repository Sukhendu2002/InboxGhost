'use client';

import { useEffect, useCallback, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Inbox, Mail, Paperclip, Trash2, Clock, RefreshCw } from 'lucide-react';
import { MessageSummary } from '@/lib/types';
import { useInboxStore } from '@/lib/store';
import { ApiClient } from '@/lib/api';
import { toast } from 'sonner';

interface MessageListProps {
  address: string;
  messages: MessageSummary[];
  onMessageSelect: (messageId: string) => void;
  selectedMessageId?: string | null;
}

export function MessageList({ address, messages, onMessageSelect, selectedMessageId }: MessageListProps) {
  const { setMessages, setLoading, setError, isLoading } = useInboxStore();
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const result = await ApiClient.getMessages(address);
      setMessages(result.messages);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [address, setMessages, setLoading, setError]);

  const deleteMessage = async (messageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await ApiClient.deleteMessage(address, messageId);
      await loadMessages(); // Refresh the list
      toast.success('Message deleted');
    } catch {
      toast.error('Failed to delete message');
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  useEffect(() => {
    if (address) {
      loadMessages();
      
      // Set up auto-refresh every 10 seconds
      const interval = setInterval(() => {
        loadMessages();
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [address, loadMessages]);

  if (messages.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Inbox (0)
            </CardTitle>
            <div className="flex items-center gap-2">
              {lastRefresh && (
                <span className="text-xs text-muted-foreground">
                  Auto-refresh: {lastRefresh.toLocaleTimeString()}
                </span>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={loadMessages}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
          <p className="text-muted-foreground text-center">
            Messages sent to <code className="text-sm bg-muted px-1 rounded">{address}</code> will appear here in real-time.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Inbox ({messages.length})
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastRefresh && (
              <span className="text-xs text-muted-foreground">
                Auto-refresh: {lastRefresh.toLocaleTimeString()}
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={loadMessages}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
                selectedMessageId === message.id ? 'bg-muted' : ''
              }`}
              onClick={() => onMessageSelect(message.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">
                      {message.from}
                    </span>
                    {message.hasAttachments && (
                      <Paperclip className="h-3 w-3 text-muted-foreground" />
                    )}
                  </div>
                  <h4 className="font-medium truncate mb-1">
                    {message.subject || '(No subject)'}
                  </h4>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatTime(message.receivedAt)}
                    </Badge>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => deleteMessage(message.id, e)}
                  className="shrink-0 h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}