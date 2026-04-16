#!/bin/bash

# Simple Docker deployment without docker-compose

echo "Building Docker image..."
docker build -t sdg-onestop .

echo "Running Docker container..."
docker run -d \
  --name sdg-onestop \
  -p 4000:5000 \
  -e DATABASE_URL="postgresql://localhost:5432/sdg_onestop" \
  -e SESSION_SECRET="your-secret-here" \
  -e NODE_ENV="production" \
  sdg-onestop

echo "Container started! Check logs with: docker logs -f sdg-onestop"
echo "Stop container with: docker stop sdg-onestop"
