# Dockerfile — multi-stage build placeholder
# Full implementation in Story 1.5

FROM node:22-alpine AS base
WORKDIR /app

# Build stage
FROM base AS builder
COPY backend/package*.json ./backend/
RUN cd backend && npm ci
COPY backend/ ./backend/
RUN cd backend && npm run build

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
