#!/bin/bash

# Build and Deploy Script for Production

echo "Building SDG One Stop for production..."

# Install dependencies
npm ci

# Build the application
npm run build

# Run database migrations (if needed)
# npm run db:migrate

echo "Build complete!"
echo "To deploy:"
echo "1. Set up a PostgreSQL database"
echo "2. Set environment variables from .env.example"
echo "3. Run: npm start"
