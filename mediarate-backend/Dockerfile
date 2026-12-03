FROM node:26-slim AS base
RUN npm install -g pnpm@12
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# all dependencies + compiled app
FROM base AS build
RUN pnpm install --frozen-lockfile
COPY . .
# prisma.config.ts requires DB_URL, but generate never connects to it
RUN DB_URL=postgresql://unused pnpm prisma:generate
RUN pnpm build

# one-off container: applies migrations and exits. needs the prisma cli (a dev dependency)
FROM build AS migrate
CMD ["pnpm", "prisma", "migrate", "deploy"]

# production dependencies only
FROM base AS prod-deps
RUN pnpm install --frozen-lockfile --prod

# what runs in production: no pnpm, no dev dependencies, no sources
FROM node:26-slim AS app
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
RUN mkdir -p uploads/avatars uploads/banners && chown -R node:node uploads
USER node
CMD ["node", "dist/src/main.js"]
