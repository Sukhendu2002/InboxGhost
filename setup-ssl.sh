#!/bin/bash

# Create SSL directory
mkdir -p nginx/ssl

# Generate self-signed SSL certificate (for testing)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/key.pem \
  -out nginx/ssl/cert.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=inboxghost.email"

echo "SSL certificates generated!"
echo "Note: These are self-signed certificates for testing."
echo "For production, use Let's Encrypt or a proper CA."
