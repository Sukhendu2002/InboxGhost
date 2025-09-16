# PRD – Disposable Email Web App

## 1. Product Overview

### Vision
Build a privacy-focused, disposable email service that enables users to generate temporary email addresses for protecting their primary inbox from spam, marketing emails, and potential data breaches.

### Core Value Proposition
- **Instant Generation**: Create disposable emails in one click
- **Real-time Delivery**: Receive emails instantly via WebSocket connections  
- **Zero Registration**: Complete anonymity with no account creation required
- **Auto-Expiry**: Automatic cleanup prevents long-term data retention
- **Mobile-First**: Responsive design optimized for all devices

### Success Metrics
- **User Engagement**: Average session duration > 5 minutes
- **Adoption**: 10,000+ unique addresses generated per month
- **Performance**: < 2 second email generation time
- **Reliability**: 99.5% uptime for email reception
- **Conversion**: 5% upgrade rate to premium features

## 2. Target Users & Use Cases

### Primary Users
- **Privacy-conscious individuals** protecting personal email
- **Developers** testing email functionality
- **Online shoppers** avoiding marketing emails
- **Beta testers** signing up for services

### Key Use Cases
- Newsletter signups without spam consequences
- One-time account verifications
- Testing email integrations during development
- Temporary communication for online transactions
- Avoiding data collection by untrusted services

## 3. Feature Requirements

### 3.1 Core Features (MVP)

#### Email Address Generation
- **Requirement**: Generate unique disposable addresses instantly
- **Specifications**:
  - Format: `{random-string}@{domain}.com`
  - Random string: 8-character nanoid (URL-safe)
  - Default TTL: 1 hour
  - Rate limit: 5 addresses per IP per minute
- **User Story**: "As a user, I want to generate a disposable email in one click so I can use it immediately for signups"

#### Real-time Inbox
- **Requirement**: Display received emails in real-time
- **Specifications**:
  - WebSocket connection for live updates
  - Message list with sender, subject, timestamp
  - HTML and plain text rendering
  - Attachment download support
  - Maximum 50 messages per inbox
- **User Story**: "As a user, I want to see incoming emails immediately so I can respond to verification emails quickly"

#### Message Management
- **Requirement**: View and interact with received emails
- **Specifications**:
  - Expandable message preview
  - Safe HTML rendering (sanitized)
  - Attachment preview for common formats
  - Copy email content to clipboard
  - Individual message deletion
- **User Story**: "As a user, I want to read my emails in a clean interface so I can extract important information easily"

### 3.2 Enhanced Features (Phase 2)

#### Custom Aliases
- **Requirement**: Allow users to choose memorable aliases
- **Specifications**:
  - Format: `{custom-name}@{domain}.com`
  - 3-20 character limit, alphanumeric + hyphens
  - Availability check via API
  - Premium feature ($2/month)

#### Extended TTL
- **Requirement**: Longer-lived email addresses
- **Specifications**:
  - Free: 1 hour
  - Premium: 24 hours, 7 days, or 30 days
  - Custom expiration time selection

#### Email Forwarding
- **Requirement**: Forward emails to permanent address
- **Specifications**:
  - Forward to verified email address
  - Optional: Forward only specific senders
  - Premium feature with usage limits

## 4. Technical Architecture

### 4.1 System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js       │    │   Express.js    │    │   Redis Cache   │
│   Frontend      │───▶│   API Server    │───▶│   & Store       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   S3 Object     │
                       │   Storage       │
                       └─────────────────┘
                                ▲
                                │
┌─────────────────┐    ┌─────────────────┐
│   SMTP          │───▶│   Email Parser  │
│   Receiver      │    │   Service       │
└─────────────────┘    └─────────────────┘
        ▲
        │
┌─────────────────┐
│   External      │
│   Email via MX  │
└─────────────────┘
```

### 4.2 Technology Stack

#### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand for WebSocket state
- **Real-time**: Socket.IO client
- **Deployment**: Vercel

#### Backend
- **Framework**: Express.js with TypeScript
- **Database**: Redis (primary) + PostgreSQL (analytics)
- **File Storage**: AWS S3 or MinIO
- **WebSockets**: Socket.IO
- **Email Processing**: Nodemailer + mailparser
- **Queue**: Bull Queue with Redis
- **Deployment**: Docker on AWS ECS

#### Infrastructure
- **DNS/MX**: Cloudflare
- **CDN**: CloudFront
- **Monitoring**: DataDog
- **Error Tracking**: Sentry

### 4.3 Data Models

#### Address Metadata
```
{
  address: string,
  createdAt: Date,
  expiresAt: Date,
  messageCount: number,
  maxMessages: number,
  isPremium: boolean,
  customAlias?: string
}
```

#### Email Message
```
{
  id: string,
  from: string,
  to: string,
  subject: string,
  textContent: string,
  htmlContent: string,
  receivedAt: Date,
  attachments: Attachment[],
  size: number
}
```

#### Attachment
```
{
  filename: string,
  contentType: string,
  size: number,
  s3Key: string,
  downloadUrl: string
}
```

## 5. API Specification

### 5.1 REST Endpoints

#### Address Management
```
POST /api/v1/address
  Body: { ttl?: number, customAlias?: string }
  Response: { address: string, expiresAt: string, qrCode?: string }

GET /api/v1/address/{address}/info
  Response: { address: string, expiresAt: string, messageCount: number }

DELETE /api/v1/address/{address}
  Response: { success: boolean }
```

#### Inbox Operations
```
GET /api/v1/inbox/{address}
  Query: ?page=1&limit=20
  Response: { messages: MessageSummary[], hasMore: boolean }

GET /api/v1/inbox/{address}/messages/{messageId}
  Response: { message: EmailMessage }

GET /api/v1/inbox/{address}/messages/{messageId}/attachments/{filename}
  Response: File download
```

#### Health & Status
```
GET /api/health
  Response: { status: 'ok', timestamp: string, version: string }

GET /api/stats
  Response: { activeAddresses: number, messagesProcessed: number }
```

### 5.2 WebSocket Events

#### Client → Server
```
// Subscribe to address
{ type: 'SUBSCRIBE', address: 'abc123@example.com' }

// Unsubscribe
{ type: 'UNSUBSCRIBE', address: 'abc123@example.com' }
```

#### Server → Client
```
// New message received
{ 
  type: 'NEW_MESSAGE', 
  address: 'abc123@example.com',
  message: { id, from, subject, receivedAt }
}

// Address expired
{ type: 'ADDRESS_EXPIRED', address: 'abc123@example.com' }

// Connection status
{ type: 'CONNECTED', timestamp: '2024-01-01T00:00:00Z' }
```

## 6. User Experience Design

### 6.1 User Flows

#### Primary Flow: Generate & Use Email
1. **Landing Page**: User sees CTA "Generate Disposable Email"
2. **Generation**: Click generates address instantly, shows copy button
3. **Usage**: User copies address and uses it for signup
4. **Monitoring**: User keeps tab open to watch for incoming emails
5. **Reception**: Email appears in real-time with notification
6. **Interaction**: User clicks to read full email content

#### Secondary Flow: Premium Upgrade
1. **Feature Discovery**: User sees premium features during usage
2. **Pricing Page**: Clear comparison of free vs premium
3. **Checkout**: Simple Stripe integration
4. **Enhanced Experience**: Immediate access to premium features

### 6.2 Mobile Considerations
- Touch-optimized buttons (minimum 44px)
- Swipe gestures for message actions
- Responsive email rendering
- Offline message caching
- Push notifications for PWA version

## 7. Security & Privacy

### 7.1 Privacy Protection
- **No User Tracking**: No cookies, localStorage, or fingerprinting
- **Data Minimization**: Store only essential email metadata
- **Automatic Deletion**: Complete data removal after TTL expiry
- **Anonymous Usage**: No IP address logging beyond rate limiting
- **GDPR Compliance**: Right to deletion via address expiry

### 7.2 Security Measures
- **Rate Limiting**: Progressive delays for rapid requests
- **Input Validation**: Strict email parsing and sanitization
- **XSS Protection**: HTML sanitization for email rendering
- **CSRF Protection**: Stateless API design
- **DDoS Mitigation**: Cloudflare protection + request throttling

### 7.3 Abuse Prevention
- **Size Limits**: 10MB per message, 100MB total per inbox
- **Content Filtering**: Spam detection and malware scanning
- **IP Reputation**: Block known malicious sources
- **Honeypot Detection**: Identify and block bot traffic
- **Usage Analytics**: Monitor for suspicious patterns

## 8. Performance Requirements

### 8.1 Response Times
- **Email Generation**: < 500ms
- **Message Reception**: < 2s from SMTP to WebSocket
- **Inbox Loading**: < 1s for message list
- **Message Content**: < 800ms for full message
- **Attachment Download**: Depends on size, CDN-optimized

### 8.2 Scalability Targets
- **Concurrent Users**: 10,000 active WebSocket connections
- **Email Volume**: 100,000 emails processed per hour
- **Storage**: 1TB of attachment storage
- **Database**: 1M active addresses simultaneously

### 8.3 Reliability Standards
- **Uptime**: 99.5% availability
- **Email Delivery**: 99.9% of emails successfully processed
- **Data Consistency**: Zero message loss during processing
- **Backup Strategy**: Real-time Redis replication + S3 versioning

## 9. Monitoring & Analytics

### 9.1 Key Metrics
- **Usage**: Addresses created, emails received, active sessions
- **Performance**: Response times, error rates, WebSocket latency
- **Business**: Conversion rates, premium signups, churn
- **Technical**: Server resources, database performance, queue depth

### 9.2 Alerting
- **Critical**: Service downtime, database connection loss
- **Warning**: High error rates, slow response times
- **Info**: Unusual traffic patterns, high usage spikes

## 10. Development Phases

### Phase 1: MVP (1 weeks)
- [ ] Basic email generation and reception
- [ ] Simple inbox interface
- [ ] WebSocket real-time updates
- [ ] Attachment support
- [ ] Basic security measures

### Phase 2: Enhancement (1 weeks)
- [ ] Custom aliases
- [ ] Extended TTL options
- [ ] Mobile optimization
- [ ] Performance improvements
- [ ] Advanced security

### Phase 3: Monetization (1 weeks)
- [ ] Premium features
- [ ] Payment integration
- [ ] User accounts (optional)
- [ ] Analytics dashboard
- [ ] Email forwarding

### Phase 4: Scale (future)
- [ ] API for developers
- [ ] Multi-domain support
- [ ] Advanced filtering
- [ ] Team/business features
- [ ] Third-party integrations

## 11. Success Criteria

### Launch Criteria
- [ ] Core functionality working end-to-end
- [ ] Security audit completed
- [ ] Performance benchmarks met
- [ ] Mobile responsive design
- [ ] Basic monitoring in place

### 6-Month Goals
- [ ] 50,000+ addresses generated
- [ ] 10% premium conversion rate
- [ ] < 2s average email delivery time
- [ ] 99.5% uptime achieved
- [ ] Positive user feedback (4.5+ stars)

## 12. Risks & Mitigation

### Technical Risks
- **Email Deliverability**: Partner with established SMTP providers
- **Scalability Issues**: Implement horizontal scaling
- **Data Loss**: Multiple backup strategies and replication

### Business Risks
- **Spam/Abuse**: Robust filtering and rate limiting
- **Legal Issues**: Clear ToS and privacy policy
- **Competition**: Focus on superior UX and reliability

### Operational Risks
- **Infrastructure Costs**: Monitor usage and optimize resources
- **Team Capacity**: Prioritize features based on user feedback
- **Security Breaches**: Regular audits and penetration testing