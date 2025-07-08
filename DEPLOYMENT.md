# Deployment Guide for PrepAI

## Issue Resolution

The deployment was failing because Replit's static deployment expects the `index.html` file to be located directly in the `dist/` directory, but the current Vite configuration builds it to `dist/public/index.html`.

## Solution

A build script `build-deploy.sh` has been created that:
1. Runs the standard build process (`npm run build`)
2. Copies client files from `dist/public/` to `dist/` 
3. Removes the nested `public` directory
4. Leaves files in the correct structure for deployment

## How to Deploy

1. **Prepare for deployment:**
   ```bash
   ./build-deploy.sh
   ```

2. **Verify the structure:**
   ```bash
   ls -la dist/
   ```
   
   You should see:
   - `index.html` (client entry point)
   - `assets/` (client assets)
   - `index.js` (server)

3. **Deploy using Replit's deployment feature**

## File Structure After Build

```
dist/
├── index.html          # Client entry point (required by Replit)
├── assets/             # Client assets (CSS, JS, images)
│   ├── index-*.css
│   └── index-*.js
└── index.js            # Server bundle
```

## Notes

- The `build-deploy.sh` script is necessary because the Vite configuration files cannot be modified
- The production server (`npm start`) will correctly serve files from this structure
- This solution maintains compatibility with both development and production environments