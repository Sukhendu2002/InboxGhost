'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Download, Copy, Calendar, User, FileText } from 'lucide-react';
import { EmailMessage } from '@/lib/types';
import { ApiClient } from '@/lib/api';
import { toast } from 'sonner';

interface MessageViewerProps {
  address: string;
  messageId: string;
}

export function MessageViewer({ address, messageId }: MessageViewerProps) {
  const [message, setMessage] = useState<EmailMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showHtml, setShowHtml] = useState(false);

  useEffect(() => {
    const loadMessage = async () => {
      setIsLoading(true);
      try {
        const messageData = await ApiClient.getMessage(address, messageId);
        setMessage(messageData);
      } catch (error) {
        toast.error('Failed to load message');
      } finally {
        setIsLoading(false);
      }
    };

    loadMessage();
  }, [address, messageId]);

  const copyContent = async (content: string) => {
    await navigator.clipboard.writeText(content);
    toast.success('Content copied to clipboard!');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (!message) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Message not found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Message Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Message Header */}
        <div className="space-y-4 p-4 bg-muted rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">From:</span>
              </div>
              <p className="text-sm font-mono bg-background px-2 py-1 rounded">
                {message.from}
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Received:</span>
              </div>
              <p className="text-sm">
                {formatDate(message.receivedAt)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium">Subject:</span>
            <p className="text-lg font-semibold">
              {message.subject || '(No subject)'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline">
              Size: {formatSize(message.size)}
            </Badge>
            {message.attachments.length > 0 && (
              <Badge variant="secondary">
                {message.attachments.length} attachment{message.attachments.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>

        {/* Attachments */}
        {message.attachments.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Download className="h-4 w-4" />
              Attachments
            </h4>
            <div className="space-y-2">
              {message.attachments.map((attachment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{attachment.filename}</p>
                      <p className="text-xs text-muted-foreground">
                        {attachment.contentType} • {formatSize(attachment.size)}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <Download className="h-3 w-3 mr-1" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message Content */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Message Content</h4>
            <div className="flex gap-2">
              {message.htmlContent && (
                <Button
                  size="sm"
                  variant={showHtml ? "default" : "outline"}
                  onClick={() => setShowHtml(!showHtml)}
                >
                  {showHtml ? 'Show Text' : 'Show HTML'}
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyContent(showHtml ? message.htmlContent : message.textContent)}
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
          </div>

          <div className="border rounded-lg">
            {showHtml && message.htmlContent ? (
              <div className="p-4">
                <div 
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: message.htmlContent }}
                />
              </div>
            ) : (
              <pre className="p-4 text-sm whitespace-pre-wrap font-mono bg-muted/30 rounded-lg overflow-auto max-h-96">
                {message.textContent || 'No text content'}
              </pre>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}