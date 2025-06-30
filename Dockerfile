# backend/Dockerfile
FROM node:18-alpine AS base

# Install dependencies needed for native modules and PostgreSQL client
RUN apk add --no-cache postgresql-client curl

WORKDIR /app

# Copy package files
COPY package*.json ./

# Development stage
FROM base AS development

# Install all dependencies (including dev dependencies)
RUN npm ci

# Copy source code
COPY . .

# Copy and make entrypoint script executable
COPY scripts/dev-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/dev-entrypoint.sh

# Expose port and debug port
EXPOSE 3000 9229

# Use the entrypoint script
ENTRYPOINT ["/usr/local/bin/dev-entrypoint.sh"]

# Production stage
FROM base AS production

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "run", "start:prod"]