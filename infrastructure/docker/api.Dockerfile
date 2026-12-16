# ==============================================================================
# Art Glamour API — Multi-Stage Production Dockerfile (NestJS + Prisma + Node 22)
# Build context: repository root (.)
# ==============================================================================

FROM node:22-alpine AS deps
WORKDIR /app

RUN apk add --no-cache openssl

# Copy monorepo manifests for deterministic dependency installation
COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN npm ci

COPY packages/shared packages/shared
COPY apps/api apps/api

RUN npx prisma generate --schema=apps/api/prisma/schema.prisma

FROM deps AS builder
WORKDIR /app

RUN npm run build --workspace=@art-glamour/api \
  && npm prune --omit=dev

# ------------------------------------------------------------------------------
# Runtime Stage (Minimal, Non-Root)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app

RUN apk add --no-cache openssl curl \
  && addgroup -g 1001 -S nodejs \
  && adduser -S nestapi -u 1001

ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder --chown=nestapi:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nestapi:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=nestapi:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=deps --chown=nestapi:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder --chown=nestapi:nodejs /app/packages/shared ./packages/shared
COPY --from=builder --chown=nestapi:nodejs /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder --chown=nestapi:nodejs /app/apps/api/dist ./apps/api/dist
COPY --from=builder --chown=nestapi:nodejs /app/apps/api/prisma ./apps/api/prisma

RUN mkdir -p /app/apps/api/uploads && chown -R nestapi:nodejs /app/apps/api/uploads

USER nestapi
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:4000/api/v1/health || exit 1

CMD ["node", "apps/api/dist/src/main.js"]
