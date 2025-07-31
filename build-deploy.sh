#!/bin/bash

echo "Building project for Autoscale deployment..."

# Build the project (this creates dist/public/ for client and dist/index.js for server)
npm run build

# Check if build was successful
if [ ! -f "dist/index.js" ] || [ ! -d "dist/public" ]; then
    echo "❌ Build failed - missing dist/index.js or dist/public/"
    exit 1
fi

echo "✅ Build complete - ready for Autoscale deployment"
echo ""
echo "Deployment structure:"
echo "├── dist/"
echo "│   ├── index.js      (Express server)"
echo "│   └── public/       (Client assets)"
echo "│       ├── index.html"
echo "│       └── assets/"
echo ""
echo "🚨 IMPORTANT: Make sure your deployment is configured for AUTOSCALE, not Static"
echo ""
echo "To fix deployment issues:"
echo "1. Go to the Deployments tab in Replit"
echo "2. Change deployment type from 'Static' to 'Autoscale'"
echo "3. Set run command to: npm start"
echo "4. Remove any port forwarding configuration"
echo "5. Deploy with this build"