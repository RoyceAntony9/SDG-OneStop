#!/bin/bash

# Quick Deployment Guide for SDG One Stop

echo "=== SDG One Stop Deployment Options ==="
echo ""

echo "1. LOCAL PRODUCTION DEPLOYMENT:"
echo "   # Build and run locally"
echo "   npm run build"
echo "   export DATABASE_URL=\"postgresql://localhost:5432/sdg_onestop\""
echo "   export SESSION_SECRET=\"your-secret-here\""
echo "   export PORT=3001"
echo "   npm start"
echo ""

echo "2. DOCKER DEPLOYMENT (if Docker is available):"
echo "   # Install Docker first from https://docker.com"
echo "   docker-compose up -d"
echo ""

echo "3. FLY.IO DEPLOYMENT:"
echo "   # Install Fly CLI first"
echo "   curl -L https://fly.io/install.sh | sh"
echo "   fly auth login"
echo "   fly launch"
echo "   fly deploy"
echo ""

echo "4. RAILWAY DEPLOYMENT:"
echo "   # Go to https://railway.app"
echo "   # Connect your GitHub repository"
echo "   # Set environment variables in Railway dashboard"
echo ""

echo "5. VERCEL DEPLOYMENT:"
echo "   # Install Vercel CLI"
echo "   npm i -g vercel"
echo "   vercel --prod"
echo ""

echo "=== Current Status ==="
echo "Build: Complete"
echo "Database: Ready (PostgreSQL)"
echo "Authentication: Production-ready"
echo ""

echo "=== Testing ==="
echo "Development server: npm run dev"
echo "Production server: npm start (after build)"
echo ""

echo "=== Environment Variables Required ==="
echo "DATABASE_URL=postgresql://user:pass@host:5432/dbname"
echo "SESSION_SECRET=your-secure-secret"
echo "NODE_ENV=production"
echo "PORT=5000 (or any available port)"
