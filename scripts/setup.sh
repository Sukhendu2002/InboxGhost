#!/bin/bash

echo "🚀 Setting up InboxGhost Development Environment"
echo "=============================================="

# Stop any existing containers
echo "📦 Stopping existing containers..."
docker-compose -f docker-compose.full.yml down

# Build and start all services
echo "🏗️  Building and starting all services..."
docker-compose -f docker-compose.full.yml up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "🔍 Checking service status..."
docker-compose -f docker-compose.full.yml ps

echo ""
echo "✅ Setup complete!"
echo ""
echo "📱 Access your services:"
echo "  Frontend:     http://localhost:3000"
echo "  Backend API:  http://localhost:3001"
echo "  Mailhog UI:   http://localhost:8025"
echo "  Redis:        localhost:6379"
echo ""
echo "🧪 Test the setup:"
echo "  1. Open http://localhost:3000"
echo "  2. Generate a disposable email"
echo "  3. Send test email via API or Mailhog"
echo "  4. Watch real-time updates!"
echo ""
echo "📋 Useful commands:"
echo "  View logs:    docker-compose -f docker-compose.full.yml logs -f"
echo "  Stop all:     docker-compose -f docker-compose.full.yml down"
echo "  Restart:      docker-compose -f docker-compose.full.yml restart"