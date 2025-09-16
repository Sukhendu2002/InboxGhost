# Domain Setup Guide for InboxGhost

## 🎯 Quick Setup Options

### Option 1: Testing with Local Development (No Domain Required)
For development and testing, you can simulate email receiving without a real domain.

### Option 2: Free Subdomain Services
- **ngrok.io**: Get a free subdomain for testing
- **Railway.app**: Free subdomain with deployment
- **Vercel.app**: Free subdomain when deploying

### Option 3: Purchase a Domain
Recommended registrars:
- **Cloudflare** ($8-12/year) - Best for DNS management
- **Namecheap** ($8-15/year) - User-friendly
- **Porkbun** ($6-10/year) - Cheapest option

## 📧 Email Infrastructure Setup

### Step 1: Choose Your Domain Strategy

#### For Testing (No Cost)
```bash
# Use localhost for development
EMAIL_DOMAIN=localhost
# Or use a test domain
EMAIL_DOMAIN=test.inboxghost.local
```

#### For Production
```bash
# Your actual domain
EMAIL_DOMAIN=yourdomain.com
# Or subdomain
EMAIL_DOMAIN=mail.yourdomain.com
```

### Step 2: DNS Configuration (For Real Domain)

Add these DNS records to your domain:

```dns
# MX Record (Mail Exchange)
Type: MX
Name: @ (or your subdomain)
Value: mail.yourdomain.com
Priority: 10

# A Record (Points to your server)
Type: A
Name: mail
Value: YOUR_SERVER_IP

# Optional: SPF Record (Spam Protection)
Type: TXT
Name: @
Value: "v=spf1 mx ~all"
```

### Step 3: Server Setup Options

#### Option A: Self-Hosted (VPS/Cloud)
- **DigitalOcean**: $5/month droplet
- **Linode**: $5/month nanode
- **AWS EC2**: t3.micro (free tier)
- **Google Cloud**: e2-micro (free tier)

#### Option B: Email Service Providers
- **Mailgun**: Free tier (100 emails/day)
- **SendGrid**: Free tier (100 emails/day)
- **Amazon SES**: Pay per use ($0.10/1000 emails)

## 🚀 Quick Start for Development

### 1. Use Mailhog for Local Testing
```bash
# Install Mailhog (catches emails locally)
docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog

# Update your .env
SMTP_HOST=localhost
SMTP_PORT=1025
EMAIL_DOMAIN=localhost
```

### 2. Use Mailtrap for Testing
```bash
# Sign up at mailtrap.io (free)
# Get SMTP credentials and add to .env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_username
SMTP_PASS=your_password
```

## 💰 Cost Breakdown

### Free Options (Development)
- Local testing with Mailhog: **$0**
- Mailtrap testing: **$0** (500 emails/month)
- ngrok subdomain: **$0** (with limitations)

### Minimal Production Setup
- Domain registration: **$8-12/year**
- VPS hosting: **$5/month**
- **Total: ~$68/year**

### Managed Service Setup
- Domain: **$8-12/year**
- Vercel hosting: **$0** (hobby plan)
- Mailgun: **$0** (100 emails/day)
- **Total: ~$8-12/year**

## 🛠 Implementation Steps

### For Immediate Testing (Recommended)
1. Use the Mailhog setup below
2. Test email generation and UI
3. Implement SMTP receiver
4. Later upgrade to real domain

### For Production
1. Register domain
2. Set up VPS/cloud server
3. Configure DNS records
4. Deploy application
5. Set up SSL certificates

## 📝 Next Steps

Choose your approach and I'll help you implement it:

1. **Quick Testing**: Set up Mailhog for local development
2. **Free Production**: Use Railway/Vercel with managed email service
3. **Full Control**: Purchase domain and set up VPS

Which option would you like to start with?