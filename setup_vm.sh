#!/bin/bash

echo "🖥️  Setting up Nusra's Cookie System on VM"
echo "=========================================="

# Install nginx
echo "📦 Installing Nginx..."
sudo apt update
sudo apt install -y nginx

# Backup original nginx config
echo "💾 Backing up original nginx config..."
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup

# Copy our nginx configuration
echo "📋 Installing nginx configuration..."
sudo cp nginx.conf /etc/nginx/sites-available/nusra-cookie.conf

# Create symlink to enable the site
echo "🔗 Enabling nginx site..."
sudo ln -sf /etc/nginx/sites-available/nusra-cookie.conf /etc/nginx/sites-enabled/

# Remove default nginx site
echo "🗑️  Removing default nginx site..."
sudo rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
echo "🧪 Testing nginx configuration..."
if sudo nginx -t; then
    echo "✅ Nginx configuration is valid"
else
    echo "❌ Nginx configuration has errors"
    exit 1
fi

# Start/restart nginx
echo "🚀 Starting nginx..."
sudo systemctl enable nginx
sudo systemctl restart nginx

echo "✅ Nginx setup complete!"

echo "=========================================="
echo "setting up frontend"
echo "=========================================="

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js and npm
echo "📦 Installing Node.js and npm..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Navigate to frontend directory
cd front_end

# Clean install dependencies
echo "📦 Installing frontend dependencies..."
rm -rf node_modules package-lock.json
npm install

# fix errors (i get some erros which require the below )
npm audit fix --force
npm fund

# copy out files to the nginx root directory
sudo cp -r out/* /var/www/html/

echo "✅ frontend setup complete!"
echo "=========================================="
echo "setting up backend"
echo "=========================================="

# Install Python dependencies
echo "📦 Installing Python dependencies..."
sudo apt install python3-pip
sudo apt install python3.12-venv
python3 -m venv vm_venv
source vm_venv/bin/activate
pip install -r requirements.txt

# Kill any existing processes on port 5001
echo "🔧 Cleaning up existing processes..."
sudo lsof -ti:5001 | xargs kill -9 2>/dev/null || true
sleep 2

# start the backend server
# Start with Gunicorn
gunicorn --bind 127.0.0.1:5001 --workers 2 --timeout 30 wsgi:application --daemon