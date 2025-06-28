# ---------- Base ----------
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma

# ---------- Dependencies for Runtime ----------
FROM base AS deps
RUN npm ci --only=production

# ---------- Build Stage ----------
FROM base AS builder
COPY . .
RUN npm install              # <-- install devDependencies including Nest CLI
RUN npm run build

# ---------- Production Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy only what's needed for production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package*.json ./
COPY prisma ./prisma

# Generate Prisma client
RUN npx prisma generate

# Use non-root user for safety
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001
USER nestjs

EXPOSE 3000
CMD ["node", "dist/main"]
