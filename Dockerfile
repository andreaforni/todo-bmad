# Stage 1: Build frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend
FROM node:22-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
# Generate Prisma client before compiling TypeScript
RUN npx prisma generate
RUN npm run build

# Stage 3: Production runner
FROM node:22-alpine AS runner
WORKDIR /app
# Reinstall only production dependencies (lean image)
COPY --from=backend-builder /app/backend/package*.json ./
RUN npm ci --omit=dev
# Copy compiled backend
COPY --from=backend-builder /app/backend/dist ./dist
# Copy Prisma generated client into dist/generated/ (matches compiled require paths)
COPY --from=backend-builder /app/backend/generated ./dist/generated
# Copy frontend SPA assets
COPY --from=frontend-builder /app/frontend/dist ./public
# Copy Prisma migrations and config for prisma migrate deploy
COPY --from=backend-builder /app/backend/prisma ./prisma
COPY --from=backend-builder /app/backend/prisma.config.ts ./prisma.config.ts
EXPOSE 8080
ENV NODE_ENV=production
ENV PORT=8080
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/server.js"]
