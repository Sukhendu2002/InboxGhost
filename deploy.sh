#!/bin/bash

echo "🚀 InboxGhost Production Deployment Script"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DOMAIN="inboxghost.email"
VPS_IP="210.79.129.128"
EMAIL="admin@${DOMAIN}"

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root for security reasons"
   exit 1
fi

print_status "Starting InboxGhost deployment for ${DOMAIN}..."

# Update system packages
print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Docker and Docker Compose
print_status "Installing Docker and Docker Compose..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
fi

if ! command -v docker-compose &> /dev/null; then
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

# Install Certbot for SSL certificates
print_status "Installing Certbot for SSL certificates..."
sudo apt install -y certbot python3-certbot-nginx

# Create necessary directories
print_status "Creating application directories..."
mkdir -p ~/inboxghost/{nginx/ssl,nginx/logs,backend/logs}

# Clone or update repository
if [ -d "~/inboxghost/.git" ]; then
    print_status "Updating existing repository..."
    cd ~/inboxghost
    git pull origin main
else
    print_status "Repository should be uploaded to ~/inboxghost/"
fi

# Set up environment variables
print_status "Setting up environment variables..."
cat > ~/inboxghost/.env.prod << EOF
NODE_ENV=production
REDIS_URL=redis://redis:6379
FRONTEND_URL=https://${DOMAIN}
EMAIL_DOMAIN=${DOMAIN}
PORT=3001
LOG_LEVEL=info
NEXT_PUBLIC_API_URL=https://${DOMAIN}/api/v1
NEXT_PUBLIC_WS_URL=https://${DOMAIN}
EOF

# Generate SSL certificates
print_status "Generating SSL certificates for ${DOMAIN}..."
sudo certbot certonly --standalone --non-interactive --agree-tos --email ${EMAIL} -d ${DOMAIN} -d www.${DOMAIN}

# Copy SSL certificates to nginx directory
sudo cp /etc/letsencrypt/live/${DOMAIN}/fullchain.pem ~/inboxghost/nginx/ssl/${DOMAIN}.crt
sudo cp /etc/letsencrypt/live/${DOMAIN}/privkey.pem ~/inboxghost/nginx/ssl/${DOMAIN}.key
sudo chown -R $USER:$USER ~/inboxghost/nginx/ssl/

# Set up firewall
print_status "Configuring firewall..."
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 25/tcp
sudo ufw allow 587/tcp
sudo ufw --force enable

# Build and start services
print_status "Building and starting InboxGhost services..."
cd ~/inboxghost
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Set up auto-renewal for SSL certificates
print_status "Setting up SSL certificate auto-renewal..."
(crontab -l 2>/dev/null; echo "0 12 * * * /usr/bin/certbot renew --quiet && docker-compose -f ~/inboxghost/docker-compose.prod.yml restart nginx") | crontab -

# Set up log rotation
print_status "Setting up log rotation..."
sudo tee /etc/logrotate.d/inboxghost << EOF
~/inboxghost/nginx/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        docker kill --signal=USR1 inboxghost-nginx 2>/dev/null || true
    endscript
}

~/inboxghost/backend/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
}
EOF

# Display status
print_status "Checking service status..."
docker-compose -f docker-compose.prod.yml ps

print_status "Deployment completed!"
echo ""
print_status "🌐 Your InboxGhost service is now available at:"
print_status "   Website: https://${DOMAIN}"
print_status "   Email Domain: ${DOMAIN}"
echo ""
print_status "📧 SMTP Configuration:"
print_status "   SMTP Server: ${DOMAIN}"
print_status "   Port: 25 (SMTP) or 587 (Submission)"
echo ""
print_status "🔧 Management Commands:"
print_status "   View logs: docker-compose -f ~/inboxghost/docker-compose.prod.yml logs -f"
print_status "   Restart:   docker-compose -f ~/inboxghost/docker-compose.prod.yml restart"
print_status "   Stop:      docker-compose -f ~/inboxghost/docker-compose.prod.yml down"
echo ""
print_warning "Don't forget to:"
print_warning "1. Set up DNS A record for ${DOMAIN} pointing to ${VPS_IP}"
print_warning "2. Set up MX record for ${DOMAIN} pointing to ${DOMAIN}"
print_warning "3. Configure SPF, DKIM, and DMARC records for better email deliverability"
