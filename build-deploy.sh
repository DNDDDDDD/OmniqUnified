#!/bin/bash

# Build the project
npm run build

# Copy client files from dist/public to dist for deployment
cp -r dist/public/* dist/

# Remove the nested public directory 
rm -rf dist/public

echo "Build complete - files ready for deployment in dist/"