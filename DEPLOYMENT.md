# Deployment Guide

Complete guide for deploying the AOI Map Creator to production.

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All TypeScript errors resolved
- [ ] All tests passing
- [ ] No console errors or warnings
- [ ] Code reviewed and cleaned
- [ ] Dependencies updated
- [ ] Security vulnerabilities checked

### Performance
- [ ] Bundle size optimized (< 250 KB)
- [ ] Images optimized
- [ ] Lazy loading implemented (if needed)
- [ ] Code splitting verified
- [ ] Lighthouse score > 90

### Configuration
- [ ] Environment variables configured
- [ ] API endpoints verified
- [ ] Error tracking setup
- [ ] Analytics configured
- [ ] SEO meta tags added

---

## Deployment Options

### Option 1: Vercel (Recommended) ⭐

**Pros:**
- Zero configuration
- Automatic HTTPS
- Global CDN
- Instant deployments
- Free tier available

**Steps:**

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
# First deployment
vercel

# Production deployment
vercel --prod
```

4. **Configure Environment Variables** (if needed)
```bash
vercel env add VITE_WMS_URL production
vercel env add VITE_NOMINATIM_URL production
```

5. **Custom Domain** (optional)
```bash
vercel domains add yourdomain.com
```

**Vercel Configuration** (`vercel.json`):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

### Option 2: Netlify

**Pros:**
- Simple deployment
- Automatic HTTPS
- Form handling
- Serverless functions
- Free tier available

**Steps:**

1. **Install Netlify CLI**
```bash
npm i -g netlify-cli
```

2. **Login to Netlify**
```bash
netlify login
```

3. **Initialize**
```bash
netlify init
```

4. **Deploy**
```bash
# Draft deployment
netlify deploy

# Production deployment
netlify deploy --prod
```

**Netlify Configuration** (`netlify.toml`):
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

---

### Option 3: GitHub Pages

**Pros:**
- Free hosting
- GitHub integration
- Simple setup

**Cons:**
- No server-side features
- Limited to static sites

**Steps:**

1. **Install gh-pages**
```bash
npm install --save-dev gh-pages
```

2. **Update package.json**
```json
{
  "homepage": "https://yourusername.github.io/aoi-map-creator",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. **Update vite.config.ts**
```typescript
export default defineConfig({
  base: '/aoi-map-creator/',
  // ... rest of config
});
```

4. **Deploy**
```bash
npm run deploy
```

---

### Option 4: AWS S3 + CloudFront

**Pros:**
- Full control
- Scalable
- Custom configuration
- Professional setup

**Cons:**
- More complex
- Requires AWS knowledge
- Not free

**Steps:**

1. **Build the application**
```bash
npm run build
```

2. **Create S3 Bucket**
```bash
aws s3 mb s3://aoi-map-creator
```

3. **Configure bucket for static hosting**
```bash
aws s3 website s3://aoi-map-creator \
  --index-document index.html \
  --error-document index.html
```

4. **Upload files**
```bash
aws s3 sync dist/ s3://aoi-map-creator --delete
```

5. **Create CloudFront distribution**
- Origin: S3 bucket
- Viewer Protocol Policy: Redirect HTTP to HTTPS
- Compress Objects: Yes
- Price Class: Use All Edge Locations

6. **Configure custom domain** (optional)
- Add CNAME record
- Configure SSL certificate (ACM)

---

### Option 5: Docker + Any Cloud

**Dockerfile:**
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf:**
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Build and run:**
```bash
# Build image
docker build -t aoi-map-creator .

# Run container
docker run -p 80:80 aoi-map-creator

# Deploy to any cloud (AWS ECS, Google Cloud Run, Azure Container Instances)
```

---

## Environment Variables

### Production Environment Variables

Create `.env.production`:
```env
VITE_WMS_URL=https://www.wms.nrw.de/geobasis/wms_nw_dop
VITE_NOMINATIM_URL=https://nominatim.openstreetmap.org
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=production
```

### Setting Environment Variables

**Vercel:**
```bash
vercel env add VITE_WMS_URL production
```

**Netlify:**
```bash
netlify env:set VITE_WMS_URL "https://www.wms.nrw.de/geobasis/wms_nw_dop"
```

**GitHub Actions:**
```yaml
env:
  VITE_WMS_URL: ${{ secrets.VITE_WMS_URL }}
```

---

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Type check
        run: npx tsc --noEmit
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Run tests
        run: npm run test:e2e
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_WMS_URL: ${{ secrets.VITE_WMS_URL }}
          VITE_NOMINATIM_URL: ${{ secrets.VITE_NOMINATIM_URL }}
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: dist
          path: dist/
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## Performance Optimization

### Build Optimization

**vite.config.ts:**
```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'map-vendor': ['leaflet', 'react-leaflet'],
          'state-vendor': ['zustand'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
```

### Compression

Enable gzip/brotli compression:

**Vercel:** Automatic
**Netlify:** Automatic
**Nginx:**
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
gzip_min_length 1000;
```

---

## Monitoring & Analytics

### Error Tracking with Sentry

1. **Install Sentry**
```bash
npm install @sentry/react
```

2. **Configure Sentry** (`src/main.tsx`):
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

### Analytics with Plausible

Add to `index.html`:
```html
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

### Performance Monitoring

**Lighthouse CI:**
```bash
npm install -g @lhci/cli
lhci autorun
```

---

## Security Headers

### Vercel (`vercel.json`):
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ]
}
```

### Netlify (`netlify.toml`):
```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

---

## Custom Domain Setup

### Vercel
1. Go to project settings
2. Add domain
3. Configure DNS:
   - Type: CNAME
   - Name: www (or @)
   - Value: cname.vercel-dns.com

### Netlify
1. Go to domain settings
2. Add custom domain
3. Configure DNS:
   - Type: CNAME
   - Name: www
   - Value: your-site.netlify.app

---

## SSL/TLS Certificate

**Vercel:** Automatic (Let's Encrypt)
**Netlify:** Automatic (Let's Encrypt)
**AWS:** Use AWS Certificate Manager (ACM)
**Custom:** Use Let's Encrypt with Certbot

---

## Post-Deployment Checklist

### Verification
- [ ] Application loads correctly
- [ ] All features working
- [ ] Map tiles loading
- [ ] WMS layer displaying
- [ ] Search functionality working
- [ ] Drawings persisting
- [ ] No console errors
- [ ] Mobile responsive
- [ ] HTTPS enabled
- [ ] Custom domain working (if configured)

### Performance
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 2s
- [ ] Time to Interactive < 3s
- [ ] Bundle size < 250 KB

### Monitoring
- [ ] Error tracking configured
- [ ] Analytics configured
- [ ] Uptime monitoring setup
- [ ] Performance monitoring active

### Documentation
- [ ] Deployment documented
- [ ] Environment variables documented
- [ ] Rollback procedure documented
- [ ] Team notified

---

## Rollback Procedure

### Vercel
```bash
# List deployments
vercel ls

# Rollback to previous deployment
vercel rollback [deployment-url]
```

### Netlify
```bash
# List deployments
netlify deploy:list

# Restore previous deployment
netlify deploy:restore [deploy-id]
```

### GitHub Pages
```bash
# Revert to previous commit
git revert HEAD
git push origin main
npm run deploy
```

---

## Troubleshooting

### Build Fails
- Check Node.js version (18+)
- Clear node_modules and reinstall
- Check for TypeScript errors
- Verify environment variables

### Deployment Fails
- Check build logs
- Verify deployment configuration
- Check file permissions
- Verify API keys and tokens

### Application Not Loading
- Check browser console
- Verify HTTPS
- Check CSP headers
- Verify base URL configuration

### Map Not Loading
- Check WMS service status
- Verify API endpoints
- Check CORS configuration
- Check network requests

---

## Support & Resources

### Documentation
- [Vite Deployment](https://vitejs.dev/guide/static-deploy.html)
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com/)
- [AWS S3 Static Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)

### Community
- [Vite Discord](https://chat.vitejs.dev/)
- [React Discord](https://discord.gg/react)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/vite)

---

**Deployment complete! 🚀**
