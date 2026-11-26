FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json
RUN pnpm install --frozen-lockfile
COPY frontend ./frontend
COPY backend ./backend
RUN pnpm build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json
RUN pnpm install --prod --frozen-lockfile
COPY backend ./backend
COPY --from=build /app/frontend/dist ./frontend/dist
ENV PORT=3000
EXPOSE 3000
CMD ["pnpm", "--filter", "@shopez/backend", "start"]
