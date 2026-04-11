#!/bin/bash

set -euo pipefail

# DigitalOcean Frontend Deployment Script
# Replace YOUR_REGISTRY_NAME with your actual registry name

REGISTRY_NAME="illumineers-arena"
IMAGE_NAME="illumineers-arena-frontend"
VERSION=$(cat version.txt | tr -d '[:space:]')
DOCTL_CONTEXT="${DOCTL_CONTEXT:-buzzo-token}"
REGISTRY_HOST="registry.digitalocean.com"

# Load environment variables
if [ -f .env.production ]; then
  export $(cat .env.production | grep -v '^#' | xargs)
fi

echo "🏗️  Building frontend image..."

echo "🔐 Using doctl context: ${DOCTL_CONTEXT}"
doctl auth switch --context "${DOCTL_CONTEXT}" >/dev/null 2>&1 || true
doctl account get || { echo "❌ doctl is not authenticated. Run: doctl auth init --context ${DOCTL_CONTEXT}"; exit 1; }

echo "🔑 Logging into DigitalOcean Container Registry..."
doctl registry login || { echo "❌ Failed to login to DigitalOcean registry via doctl"; exit 1; }

# Build Docker image for linux/amd64 platform with build args
docker buildx build \
  --platform linux/amd64 \
  --provenance=false \
  --sbom=false \
  -f Dockerfile \
  --build-arg NEXT_PUBLIC_ROOT_URL=${NEXT_PUBLIC_ROOT_URL} \
  --build-arg DISCORD_CLIENT_ID=${DISCORD_CLIENT_ID} \
  --build-arg DISCORD_CLIENT_SECRET=${DISCORD_CLIENT_SECRET} \
  --build-arg GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID} \
  --build-arg GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET} \
  --build-arg NEXTAUTH_SECRET=${NEXTAUTH_SECRET} \
  -t ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION} \
  -t ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:latest \
  .

echo "📤 Pushing to DigitalOcean registry..."

# Push to registry
docker push ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION}
docker push ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:latest

echo "✅ Frontend deployment complete!"
echo "Image: ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION}"

