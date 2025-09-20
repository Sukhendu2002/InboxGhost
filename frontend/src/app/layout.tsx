import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "InboxGhost - Free Temporary Email Service | Disposable Email Generator",
  description: "Generate free temporary email addresses instantly. Protect your privacy with disposable emails. No registration required. Auto-expiring inbox for spam protection.",
  keywords: "temporary email, disposable email, fake email, email generator, privacy protection, spam protection, anonymous email, temp mail",
  authors: [{ name: "InboxGhost" }],
  creator: "InboxGhost",
  publisher: "InboxGhost",
  robots: "index, follow",
  openGraph: {
    title: "InboxGhost - Free Temporary Email Service",
    description: "Generate free temporary email addresses instantly. Protect your privacy with disposable emails.",
    url: "https://inboxghost.email",
    siteName: "InboxGhost",
    images: [
      {
        url: "https://inboxghost.email/og-image.png",
        width: 1200,
        height: 630,
        alt: "InboxGhost - Temporary Email Service",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InboxGhost - Free Temporary Email Service",
    description: "Generate free temporary email addresses instantly. Protect your privacy with disposable emails.",
    images: ["https://inboxghost.email/og-image.png"],
  },
  alternates: {
    canonical: "https://inboxghost.email",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
