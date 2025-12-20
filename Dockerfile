# Production Dockerfile for Frontend (without corporate network certificates)
# Use a Node.js version compatible with Next.js 16 (requires >= 20.9.0)
FROM node:22-alpine AS base

# Temporarily disable SSL verification to install ca-certificates in corporate networks
RUN apk --no-check-certificate update && \
    apk --no-check-certificate add ca-certificates

# Copy ZScaler certificate - comment out if you don't have it
# COPY ./zscaler.pem /usr/local/share/ca-certificates/zscaler.crt

# Update certificate store
RUN update-ca-certificates

# Set SSL environment variables
ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN \
    if [ -f package-lock.json ]; then npm ci --omit=dev; \
    else echo "Lockfile not found." && exit 1; \
    fi

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Declare build arguments
ARG NEXT_PUBLIC_ROOT_URL
ARG NEXT_PUBLIC_HIDE_LOGIN
ARG DISCORD_CLIENT_ID
ARG DISCORD_CLIENT_SECRET
ARG NEXTAUTH_SECRET

# Environment variables for build time
ENV NEXT_TELEMETRY_DISABLED=1
ENV ENABLE_STANDALONE=true

# Make NEXT_PUBLIC_* variables available during build
ENV NEXT_PUBLIC_ROOT_URL=$NEXT_PUBLIC_ROOT_URL
ENV NEXT_PUBLIC_HIDE_LOGIN=$NEXT_PUBLIC_HIDE_LOGIN

# Build the application
RUN NODE_OPTIONS="--max_old_space_size=4096" npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the built application
COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Install curl for healthcheck
USER root
RUN apk add --no-cache curl && chown -R nextjs:nodejs /app
USER nextjs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Run the application (use ENTRYPOINT so platforms without a run command still start)
ENTRYPOINT ["node", "server.js"]

