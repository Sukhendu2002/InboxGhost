import { Metadata } from 'next';
import { Ghost, Shield, Zap, Trash2 } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About InboxGhost - Temporary Email Service',
  description: 'Learn about InboxGhost, the free temporary email service that protects your privacy. Discover our mission and features.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="inline-flex items-center gap-3 mb-6 hover:opacity-80">
            <Ghost className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold">InboxGhost</h1>
          </Link>
          <h2 className="text-3xl font-semibold mb-4">About Our Service</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Protecting your privacy with temporary email addresses that vanish like ghosts
          </p>
        </div>

        {/* Mission */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-4 text-center">Our Mission</h3>
          <p className="text-lg text-muted-foreground text-center max-w-3xl mx-auto">
            In today&apos;s digital world, your email address is constantly requested by websites, services, 
            and apps. InboxGhost provides a shield for your real email, giving you temporary addresses 
            that protect your privacy and keep your inbox clean.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
            <h4 className="text-xl font-semibold mb-2">Privacy Protection</h4>
            <p className="text-muted-foreground">
              Keep your real email safe from spam, data breaches, and unwanted marketing
            </p>
          </div>
          
          <div className="text-center">
            <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
            <h4 className="text-xl font-semibold mb-2">Instant Generation</h4>
            <p className="text-muted-foreground">
              Create temporary email addresses in seconds with no registration required
            </p>
          </div>
          
          <div className="text-center">
            <Trash2 className="h-12 w-12 text-primary mx-auto mb-4" />
            <h4 className="text-xl font-semibold mb-2">Auto-Expiring</h4>
            <p className="text-muted-foreground">
              Messages automatically delete when addresses expire, leaving no trace
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-6 text-center">How It Works</h3>
          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="flex items-start gap-4">
              <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center font-semibold">1</div>
              <p>Generate a temporary email address instantly</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center font-semibold">2</div>
              <p>Use it for signups, downloads, or any service requiring email</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center font-semibold">3</div>
              <p>Receive emails in real-time in your temporary inbox</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center font-semibold">4</div>
              <p>Address expires automatically, protecting your privacy forever</p>
            </div>
          </div>
        </div>

        {/* Why Choose InboxGhost */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold mb-6 text-center">Why Choose InboxGhost?</h3>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>100% Free to use</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>No registration required</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Real-time email delivery</span>
              </li>
            </ul>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Secure HTTPS encryption</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Auto-expiring addresses</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Mobile-friendly interface</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="text-center">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:opacity-90 transition-opacity"
          >
            Try InboxGhost Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
