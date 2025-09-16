# DNS Configuration for inboxghost.email

## VPS Information
- **Public IP**: 210.79.129.128
- **Website**: https://inboxghost.email
- **Email Domain**: inboxghost.email

## Required DNS Records

### 1. A Records (Point domain to your VPS IP)
```
Type: A
Name: @
Value: 210.79.129.128
TTL: 3600

Type: A  
Name: www
Value: 210.79.129.128
TTL: 3600
```

### 2. MX Record (Mail Exchange for receiving emails)
```
Type: MX
Name: @
Value: inboxghost.email
Priority: 10
TTL: 3600
```

### 3. Email Security Records

#### SPF Record (Sender Policy Framework)
```
Type: TXT
Name: @
Value: "v=spf1 a mx ip4:210.79.129.128 ~all"
TTL: 3600
```

#### DMARC Record (Domain-based Message Authentication)
```
Type: TXT
Name: _dmarc
Value: "v=DMARC1; p=quarantine; rua=mailto:dmarc@inboxghost.email"
TTL: 3600
```

#### DKIM Record (DomainKeys Identified Mail) - Optional for disposable emails
```
Type: TXT
Name: default._domainkey
Value: "v=DKIM1; k=rsa; p=YOUR_DKIM_PUBLIC_KEY"
TTL: 3600
```

## Verification Commands

After setting up DNS records, verify them:

```bash
# Check A record
dig inboxghost.email A

# Check MX record  
dig inboxghost.email MX

# Check SPF record
dig inboxghost.email TXT

# Check DMARC record
dig _dmarc.inboxghost.email TXT
```

## ExCloud VPS Setup Steps

1. **Get your VPS IP address** from ExCloud dashboard
2. **Update DNS records** in your domain registrar's control panel
3. **Wait for DNS propagation** (usually 5-60 minutes)
4. **Upload InboxGhost code** to your VPS
5. **Run the deployment script**: `./deploy.sh`

## Testing Email Reception

Once deployed, test with:

```bash
# Generate a test email address
curl https://inboxghost.email/api/v1/address -X POST

# Send test email via command line
echo "Test email body" | mail -s "Test Subject" test@inboxghost.email

# Or use the Python test script (update the recipient)
python3 test_email.py
```

## Troubleshooting

### DNS Issues
- Use `nslookup` or `dig` to verify DNS propagation
- Check TTL values - lower TTL (300-600) for faster updates during setup

### Email Delivery Issues  
- Verify MX record points to correct domain
- Check firewall allows ports 25, 587, 80, 443
- Monitor logs: `docker-compose -f docker-compose.prod.yml logs -f backend`

### SSL Certificate Issues
- Ensure domain points to VPS before running Certbot
- Check nginx configuration syntax: `docker exec inboxghost-nginx nginx -t`
