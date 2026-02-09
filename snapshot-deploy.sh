#!/bin/bash
# Exit on error
set -e

# Sync data from source to project data directory
SOURCE_DIR="/home/zackmendel/.openclaw/agents/main/sessions"
DEST_DIR="/home/zackmendel/gemini3-insight/data/.openclaw/agents/main/sessions"

echo "Syncing data from $SOURCE_DIR to $DEST_DIR..."
mkdir -p "$DEST_DIR"
rsync -av --include="*.json*" --exclude="*" "$SOURCE_DIR/" "$DEST_DIR/"

# Deploy to Vercel
echo "Deploying to Vercel..."
cd /home/zackmendel/gemini3-insight
# Using npx vercel --prod --yes to deploy and skip confirmation
npx vercel --prod --yes
