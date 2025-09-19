import { Metadata } from 'next';
import { Ghost } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy - InboxGhost',
  description: 'InboxGhost privacy policy. Learn how we protect your data and privacy when using our temporary email service.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 hover:opacity-80">
            <Ghost className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">InboxGhost</h1>
          </Link>
          <h2 className="text-2xl font-semibold">Privacy Policy</h2>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className="prose prose-lg mx-auto dark:prose-invert">
          <h3>Our Commitment to Privacy</h3>
          <p>
            InboxGhost is designed with privacy as our core principle. We provide temporary email addresses 
            to protect your real email from spam and unwanted communications.
          </p>

          <h3>Information We Collect</h3>
          <ul>
            <li><strong>No Personal Information:</strong> We do not require registration or collect personal details</li>
            <li><strong>Temporary Emails:</strong> Generated email addresses are stored temporarily and auto-expire</li>
            <li><strong>Message Content:</strong> Emails received are stored temporarily and automatically deleted</li>
            <li><strong>Usage Analytics:</strong> Basic anonymous usage statistics for service improvement</li>
          </ul>

          <h3>How We Protect Your Data</h3>
          <ul>
            <li>All communications are encrypted with HTTPS</li>
            <li>Email addresses automatically expire and are deleted</li>
            <li>No permanent storage of personal information</li>
            <li>No tracking across other websites</li>
          </ul>

          <h3>Data Retention</h3>
          <p>
            Temporary email addresses and their messages are automatically deleted when they expire. 
            We do not maintain permanent records of your usage.
          </p>

          <h3>Third-Party Services</h3>
          <p>
            We use minimal third-party services for analytics and performance monitoring. 
            These services do not have access to your email content.
          </p>

          <h3>Contact Us</h3>
          <p>
            If you have questions about this privacy policy, please contact us through our website.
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
