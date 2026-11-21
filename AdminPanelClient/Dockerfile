# ==========================================
# Stage 1: Build Stage
# ==========================================
FROM docker.arvancloud.ir/node:20-alpine AS builder

WORKDIR /app

# Copy package manifests and tsconfig
COPY package*.json tsconfig.json ./

# Install all dependencies (including devDependencies for building)
RUN npm ci --verbose

# Copy full source and configuration files
COPY . .

# Set build arguments and production environment for Next.js build
ARG INTERNAL_BACKEND_URL=http://barsam-core:4001/api/v1
ARG NEXT_PUBLIC_APP_URL=http://localhost:3001
ARG NEXT_PUBLIC_APP_NAME="Barsam Administrative Management Console"
ARG SESSION_COOKIE_NAME=barsam_sid
ARG IS_ADMIN=true

ENV INTERNAL_BACKEND_URL=$INTERNAL_BACKEND_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME
ENV SESSION_COOKIE_NAME=$SESSION_COOKIE_NAME
ENV IS_ADMIN=$IS_ADMIN
ENV NODE_ENV=production

# Build Next.js application
RUN npm run build

# ==========================================
# Stage 2: Production Runtime Stage
# ==========================================
FROM docker.arvancloud.ir/node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Copy package manifests
COPY package*.json ./

# Install ONLY production runtime dependencies
RUN npm ci --omit=dev --verbose && npm cache clean --force

# Copy built bundle, public directory and config from builder stage
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/next.config.* ./

# Use non-root node user
USER node

EXPOSE 3001

CMD ["npx", "next", "start", "-p", "3001"]
