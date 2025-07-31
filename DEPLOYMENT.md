# Deployment Guide for Omniq

## Issue Resolution

The deployment was failing due to several configuration mismatches:

1. **Wrong Deployment Type**: This is a full-stack Express.js application that was configured for "Static" deployment, but needs "Autoscale" deployment to run the server
2. **Build Structure Mismatch**: The current build creates the correct structure (`dist/public/` for client, `dist/index.js` for server) which works perfectly with Autoscale deployment

## Root Cause Analysis

The deployment error occurred because:
- **Static deployment** expects `index.html` directly in `dist/` and only serves static files
- **Autoscale deployment** expects a server (like `npm start`) and can serve both API routes and static files
- This app requires server functionality (Express.js backend with API routes) so it must use Autoscale

## Solution Steps

### 1. Change Deployment Configuration
**In Replit's Deployment settings, make these changes:**

```
CHANGE FROM (Current - Static):
deploymentTarget = "static" 
build = ["npm", "run", "build"]
publicDir = "dist"

CHANGE TO (Fixed - Autoscale):
deploymentTarget = "autoscale"
build = ["npm", "run", "build"] 
run = ["npm", "start"]
```

### 2. Remove Port Forwarding (Not needed for Autoscale)
Remove this section from .replit:
```
[[ports]]
localPort = 5000
externalPort = 80
```

### 3. Build and Deploy

1. **Build the project:**
   ```bash
   ./build-deploy.sh
   ```

2. **Verify the structure:**
   ```bash
   ls -la dist/
   ```
   
   You should see:
   - `index.js` (Express server)
   - `public/` directory with `index.html` and `assets/`

3. **Deploy using Replit's deployment feature**

## File Structure After Build (Autoscale)

```
dist/
├── index.js            # Express server bundle
└── public/             # Client assets (served by Express)
    ├── index.html      # Client entry point
    └── assets/         # Client CSS, JS, images
        ├── index-*.css
        └── index-*.js
```

## How It Works

1. **Development**: `npm run dev` starts both Vite dev server and Express server
2. **Build**: `npm run build` creates optimized production files
3. **Production**: `npm start` runs Express server which:
   - Serves API routes (`/api/*`)
   - Serves static files from `dist/public/`
   - Falls back to `index.html` for client-side routing

## Notes

- The current Vite and server configuration is **correct** for Autoscale deployment
- No code changes are needed - only deployment configuration changes
- The build script validates the structure and provides clear deployment instructions
- This solution maintains full-stack functionality with proper static file servingopment and production environments