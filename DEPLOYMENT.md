# SDG One Stop - Deployment Guide

This guide covers how to deploy the SDG One Stop application to various platforms without using Replit.

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Git

## Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Set up your environment variables in `.env`:
```env
DATABASE_URL=postgresql://username:password@hostname:5432/database_name
SESSION_SECRET=your-secure-session-secret-key-here
NODE_ENV=production
PORT=5000
```

## Database Setup

1. Create a PostgreSQL database:
```bash
createdb sdg_onestop
```

2. Run database migrations:
```bash
export DATABASE_URL="postgresql://username:password@hostname:5432/sdg_onestop"
npm run db:push
```

## Deployment Options

### 1. Docker Deployment

**Using Docker Compose (Recommended for local/self-hosting):**

```bash
# Build and start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Manual Docker Deployment:**

```bash
# Build the image
docker build -t sdg-onestop .

# Run the container
docker run -d \
  --name sdg-onestop \
  -p 5000:5000 \
  -e DATABASE_URL="postgresql://username:password@hostname:5432/sdg_onestop" \
  -e SESSION_SECRET="your-secret" \
  sdg-onestop
```

### 2. Fly.io Deployment

1. Install Fly CLI and authenticate:
```bash
fly auth login
```

2. Launch the app:
```bash
fly launch
```

3. Set environment variables:
```bash
fly secrets set DATABASE_URL="postgresql://username:password@hostname:5432/sdg_onestop"
fly secrets set SESSION_SECRET="your-secure-secret"
```

4. Deploy:
```bash
fly deploy
```

### 3. Railway Deployment

1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Railway will automatically build and deploy

### 4. DigitalOcean App Platform

1. Create a new App on DigitalOcean
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### 5. Vercel Deployment

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel --prod
```

Note: You'll need to set up a PostgreSQL database separately (like with PlanetScale or Supabase).

## Authentication

The application includes a simple authentication system:

- **Development**: Automatically logs you in as a demo user
- **Production**: Uses email/password login (demo password: "demo")

To implement proper OAuth authentication, modify `server/replit_integrations/auth/productionAuth.ts`.

## Build Process

The build process:
1. Compiles TypeScript to JavaScript
2. Bundles the client-side React application
3. Creates production-ready static assets

Run manually:
```bash
npm run build
```

## Health Checks

The application includes health check endpoints:
- `/` - Application status
- `/api/auth/user` - Authentication status

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL format
- Check database server is running
- Ensure database exists

### Port Issues
- Ensure PORT environment variable is set
- Check if port is already in use

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility

## Security Considerations

1. Use a strong SESSION_SECRET
2. Enable HTTPS in production
3. Set up proper database permissions
4. Consider implementing rate limiting
5. Add CORS configuration as needed

## Monitoring

Consider setting up:
- Application monitoring (e.g., Sentry)
- Performance monitoring (e.g., New Relic)
- Database monitoring
- Log aggregation

## Scaling

For high-traffic deployments:
1. Use a managed PostgreSQL service
2. Implement Redis for session storage
3. Add load balancing
4. Consider CDN for static assets
