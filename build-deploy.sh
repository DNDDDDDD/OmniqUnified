#!/bin/bash

# Build the project
npm run build

# The production server expects files in dist/public, so keep that structure
echo "Build complete - files ready for deployment in dist/"