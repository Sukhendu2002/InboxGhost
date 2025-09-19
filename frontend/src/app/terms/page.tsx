import { Metadata } from 'next';
import { Ghost } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service - InboxGhost',
  description: 'InboxGhost terms of service. Read our terms and conditions for using our temporary email service.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 hover:opacity-80">
            <Ghost className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">InboxGhost</h1>
          </Link>
          <h2 className="text-2xl font-semibold">Terms of Service</h2>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="prose prose-lg mx-auto dark:prose-invert">
          <h3>Acceptance of Terms</h3>
          <p>
            By using InboxGhost, you agree to these terms of service. If you do not agree, 
            please do not use our service.
          </p>

          <h3>Service Description</h3>
          <p>
            InboxGhost provides temporary, disposable email addresses for privacy protection. 
            These addresses automatically expire and should not be used for important communications.
          </p>

          <h3>Acceptable Use</h3>
          <ul>
            <li>Use the service for legitimate privacy protection purposes</li>
            <li>Do not use for illegal activities or spam</li>
            <li>Do not attempt to circumvent security measures</li>
            <li>Do not use for harassment or malicious purposes</li>
          </ul>

          <h3>Service Limitations</h3>
          <ul>
            <li>Email addresses are temporary and will expire</li>
            <li>No guarantee of message delivery or retention</li>
            <li>Service may be unavailable during maintenance</li>
            <li>We reserve the right to block abusive usage</li>
          </ul>

          <h3>Disclaimer</h3>
          <p>
            InboxGhost is provided &quot;as is&quot; without warranties. We are not responsible for 
            lost messages or service interruptions. Use at your own risk.
          </p>

          <h3>Privacy</h3>
          <p>
            Your privacy is important to us. Please read our Privacy Policy to understand 
            how we handle your data.
          </p>

          <h3>Changes to Terms</h3>
          <p>
            We may update these terms occasionally. Continued use of the service constitutes 
            acceptance of any changes.
          </p>

          <h3>Contact</h3>
          <p>
            Questions about these terms? Contact us through our website.
          </p>
        </div>

        <div className="text-center mt-12">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            ← Back to InboxGhost
          </Link>
        </div>
      </div>
    </div>
  );
}
