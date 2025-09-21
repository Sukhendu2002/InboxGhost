'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Mail, Clock, RefreshCw } from 'lucide-react';
import { ApiClient } from '@/lib/api';
import { toast } from 'sonner';

interface EmailGeneratorProps {
  onAddressGenerated: (address: string, expiresAt: string) => void;
  currentAddress?: string | null;
  expiresAt?: string | null;
}

export function EmailGenerator({ onAddressGenerated, currentAddress: propCurrentAddress, expiresAt: propExpiresAt }: EmailGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [customAlias, setCustomAlias] = useState('');
  const [currentAddress, setCurrentAddress] = useState<string | null>(propCurrentAddress || null);
  const [expiresAt, setExpiresAt] = useState<string | null>(propExpiresAt || null);

  // Sync with props when they change
  useEffect(() => {
    setCurrentAddress(propCurrentAddress || null);
    setExpiresAt(propExpiresAt || null);
  }, [propCurrentAddress, propExpiresAt]);

  const generateAddress = async () => {
    setIsGenerating(true);
    try {
      const result = await ApiClient.generateAddress(1, customAlias || undefined);
      setCurrentAddress(result.address);
      setExpiresAt(result.expiresAt);
      onAddressGenerated(result.address, result.expiresAt);
      toast.success('Disposable email generated!');
      setCustomAlias('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate email');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (currentAddress) {
      await navigator.clipboard.writeText(currentAddress);
      toast.success('Email address copied to clipboard!');
    }
  };

  const formatExpiryTime = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffMs = expiry.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) {
      return `${diffMins} minutes`;
    }
    return `${Math.floor(diffMins / 60)} hours`;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center pb-4 sm:pb-6">
        <CardTitle className="flex items-center justify-center gap-2 text-lg sm:text-xl">
          <Mail className="h-5 w-5 sm:h-6 sm:w-6" />
          Generate Disposable Email
        </CardTitle>
        <CardDescription className="text-sm sm:text-base">
          Create a temporary email address that expires automatically
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
          <Input
            placeholder="Custom alias (optional)"
            value={customAlias}
            onChange={(e) => setCustomAlias(e.target.value)}
            className="flex-1 text-sm sm:text-base"
            pattern="[a-zA-Z0-9-]{3,20}"
            maxLength={20}
          />
          <Button 
            onClick={generateAddress} 
            disabled={isGenerating}
            className="min-w-[120px] w-full sm:w-auto text-sm sm:text-base"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate'
            )}
          </Button>
        </div>

        {currentAddress && (
          <div className="space-y-3 p-3 sm:p-4 bg-muted rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-sm font-medium">Your disposable email:</span>
              {expiresAt && (
                <Badge variant="secondary" className="flex items-center gap-1 w-fit text-xs">
                  <Clock className="h-3 w-3" />
                  Expires in {formatExpiryTime(expiresAt)}
                </Badge>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 sm:p-3 bg-background rounded border">
              <code className="flex-1 text-xs sm:text-sm font-mono break-all sm:break-normal overflow-hidden">{currentAddress}</code>
              <Button
                size="sm"
                variant="outline"
                onClick={copyToClipboard}
                className="shrink-0 w-full sm:w-auto"
              >
                <Copy className="h-4 w-4 mr-2 sm:mr-0" />
                <span className="sm:hidden">Copy Email</span>
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              Use this email address for signups and verification. Messages will appear below in real-time.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}