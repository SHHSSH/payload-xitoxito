# Deployment Guide

This guide covers deployment to both **Vercel** (recommended for this project) and **Fly.io**.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Option 1: Deploy to Vercel (Recommended)](#option-1-deploy-to-vercel-recommended)
- [Option 2: Deploy to Fly.io](#option-2-deploy-to-flyio)
- [Environment Variables](#environment-variables)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before deploying, complete these steps:

### 1. Fix Security Vulnerabilities

```bash
npm audit fix
npm install next@latest
```

### 2. Test Build Locally

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Test production build
npm run build
npm start
```

### 3. Verify Git Repository

```bash
git status
git add .
git commit -m "Prepare for deployment"
```

---

## Option 1: Deploy to Vercel (Recommended)

**Why Vercel?**
- Native Next.js support (built by Vercel team)
- Zero configuration required
- Automatic CI/CD from GitHub
- Global CDN included
- Free tier for personal projects
- Preview deployments for every PR

### Method A: Deploy via Vercel Dashboard (Easiest)

1. **Push to GitHub** (if not already):
   ```bash
   git push origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Deploy"

That's it! Vercel will auto-detect Next.js and deploy.

### Method B: Deploy via Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   # For preview deployment
   vercel

   # For production deployment
   vercel --prod
   ```

### Vercel Configuration

The project includes `vercel.json` with:
- Security headers (X-Frame-Options, CSP, etc.)
- Framework detection (Next.js)
- Build commands (auto-detected)

**No additional configuration needed!**

### Custom Domain on Vercel

1. Go to your project settings
2. Navigate to "Domains"
3. Add your custom domain
4. Update DNS records as instructed

---

## Option 2: Deploy to Fly.io

**Why Fly.io?**
- Full control over infrastructure
- Run Docker containers globally
- Better for apps needing databases
- WebSocket support
- Can run backend services alongside frontend

### Prerequisites for Fly.io

1. **Install Fly CLI**:
   ```bash
   # macOS/Linux
   curl -L https://fly.io/install.sh | sh

   # Windows (PowerShell)
   iwr https://fly.io/install.ps1 -useb | iex
   ```

2. **Sign up and Login**:
   ```bash
   flyctl auth signup
   # or
   flyctl auth login
   ```

### Initial Setup

1. **Launch App** (one-time setup):
   ```bash
   flyctl launch
   ```

   When prompted:
   - App name: `payload-xitoxito` (or your choice)
   - Region: Choose closest to your users (default: `iad` - Ashburn, VA)
   - Database: No (select if you need PostgreSQL)
   - Redis: No (select if you need Redis)

   This creates `fly.toml` (already included in this repo).

2. **Review Configuration**:
   The included `fly.toml` is pre-configured with:
   - Memory: 1GB
   - Auto-start/stop machines
   - Health checks
   - HTTPS enforcement

### Deploy to Fly.io

```bash
# Deploy application
flyctl deploy

# View deployment
flyctl open

# View logs
flyctl logs

# Check status
flyctl status
```

### Fly.io Environment Variables

Set secrets for production:

```bash
# Set individual secrets
flyctl secrets set NODE_ENV=production
flyctl secrets set DATABASE_URL=your_database_url

# List secrets
flyctl secrets list

# Remove secret
flyctl secrets unset SECRET_NAME
```

### Scaling on Fly.io

```bash
# Scale memory
flyctl scale memory 2048

# Scale to multiple regions
flyctl regions add lhr sea syd

# Set min/max machines
flyctl scale count 2  # Min 2 machines
flyctl scale count 2-10  # Auto-scale between 2-10
```

### Custom Domain on Fly.io

```bash
# Add certificate
flyctl certs add yourdomain.com

# Check certificate status
flyctl certs show yourdomain.com
```

Then add DNS records:
```
A     @      66.241.124.x
AAAA  @      2a09:8280:1::x
CNAME www    payload-xitoxito.fly.dev
```

---

## Environment Variables

### For Development

Create `.env.local` (already gitignored):

```bash
# Example environment variables
NEXT_PUBLIC_API_URL=http://localhost:3000
DATABASE_URL=postgresql://localhost:5432/mydb
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
```

### For Vercel Production

1. Go to Project Settings → Environment Variables
2. Add variables:
   - `NODE_ENV` → `production` (auto-set)
   - Add your custom variables

### For Fly.io Production

```bash
flyctl secrets set KEY=value
```

---

## Post-Deployment

### 1. Update Site Metadata

Edit `src/app/layout.tsx`:

```typescript
export const metadata: Metadata = {
  title: "Your App Name",
  description: "Your app description",
};
```

### 2. Add Monitoring

**Vercel:**
- Enable Vercel Analytics (Project Settings → Analytics)
- Add Sentry for error tracking

**Fly.io:**
- Built-in metrics at dashboard
- Add Sentry DSN to environment

### 3. Set up CI/CD

**Vercel:**
- Automatic on git push
- Configure in Project Settings → Git

**Fly.io:**
Create `.github/workflows/fly.yml`:

```yaml
name: Fly Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: superfly/flyctl-actions/setup-flyctl@master
      - run: flyctl deploy --remote-only
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
```

### 4. Configure Analytics

```bash
# Vercel Analytics
npm install @vercel/analytics
```

Add to `src/app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

---

## Troubleshooting

### Build Fails on Vercel

**Issue**: `Module not found` errors

**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue**: Font loading errors

**Solution**: Fonts load from Google automatically, ensure network access.

### Build Fails on Fly.io

**Issue**: Docker build timeout

**Solution**: Increase timeout
```bash
flyctl deploy --build-timeout 600
```

**Issue**: Out of memory during build

**Solution**: Increase memory temporarily
```bash
flyctl scale memory 2048
```

### Application Not Starting

**Check logs:**

```bash
# Vercel
vercel logs [deployment-url]

# Fly.io
flyctl logs
```

### Performance Issues

**Vercel**: Already optimized with edge caching

**Fly.io**: Add more regions
```bash
flyctl regions add lhr sea syd
```

### SSL Certificate Issues

**Vercel**: Automatic, contact support if issues

**Fly.io**:
```bash
flyctl certs show yourdomain.com
# Wait for DNS propagation (can take 24-48h)
```

---

## Deployment Checklist

Before going to production:

- [ ] Fix all security vulnerabilities
- [ ] Update Next.js to latest version
- [ ] Test build locally
- [ ] Update site metadata (title, description)
- [ ] Add favicon and OG images
- [ ] Configure environment variables
- [ ] Set up custom domain
- [ ] Enable monitoring/analytics
- [ ] Configure error tracking (Sentry)
- [ ] Add robots.txt and sitemap.xml
- [ ] Test on mobile devices
- [ ] Run Lighthouse audit
- [ ] Set up backup strategy (if using database)

---

## Useful Commands

### Vercel

```bash
# List deployments
vercel ls

# View logs
vercel logs [url]

# Remove deployment
vercel rm [deployment-id]

# Pull environment variables
vercel env pull .env.local
```

### Fly.io

```bash
# SSH into machine
flyctl ssh console

# View dashboard
flyctl dashboard

# Restart app
flyctl apps restart

# Destroy app
flyctl apps destroy payload-xitoxito
```

---

## Support

- **Vercel**: [vercel.com/support](https://vercel.com/support)
- **Fly.io**: [community.fly.io](https://community.fly.io)
- **Next.js**: [nextjs.org/docs](https://nextjs.org/docs)

---

## Cost Estimates

### Vercel
- **Free Tier**: Perfect for this project
  - 100GB bandwidth
  - Unlimited deployments
  - Automatic HTTPS
  - Analytics included

- **Pro**: $20/month
  - 1TB bandwidth
  - Advanced analytics
  - Team collaboration

### Fly.io
- **Free Tier**:
  - 3 shared-cpu-1x VMs (256MB RAM)
  - 3GB storage
  - 160GB outbound traffic

- **This Project**:
  - 1GB RAM VM: ~$5-10/month
  - Bandwidth: ~$0.02/GB
  - **Estimated**: $10-15/month

**Recommendation**: Start with Vercel's free tier.

---

**Happy Deploying! 🚀**
