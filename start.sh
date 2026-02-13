#!/bin/bash
# Step 4: Install dependencies and start the app
# Run this in Terminal: ./start.sh

cd "$(dirname "$0")"

echo "Installing dependencies (this may take 1-2 minutes)..."
npm install

if [ ! -d "node_modules" ]; then
  echo "ERROR: npm install failed. node_modules was not created."
  exit 1
fi

echo ""
echo "Building and starting the app..."
npm run build && npm run start
