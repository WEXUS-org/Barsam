# ==========================================
# Stage 1: Build Stage
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json tsconfig.json ./

# Install all dependencies including devDependencies for build
RUN npm ci

# Copy source files
COPY src/ ./src/

# Compile TypeScript to CommonJS JavaScript
RUN npm run build

# ==========================================
# Stage 2: Production Runtime Stage
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled files from builder stage
COPY --from=builder /app/dist ./dist

# Use non-root node user for security
USER node

# Expose default service port
EXPOSE 4001

# Start the microservice
CMD ["node", "dist/server.js"]
