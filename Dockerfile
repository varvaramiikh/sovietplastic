FROM node:22-bookworm-slim AS dependencies
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund --maxsockets=5

FROM dependencies AS build
COPY index.html vite.config.ts tsconfig*.json ./
COPY src ./src
COPY public ./public
COPY shared ./shared
RUN npm run build

FROM dependencies AS production-dependencies
RUN npm prune --omit=dev --offline --no-audit --no-fund

FROM node:22-bookworm-slim AS api
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY wserver ./wserver
COPY shared ./shared
COPY --from=build /app/dist/index.html /app/index.html
ENV APP_SHELL_PATH=/app/index.html

USER node
CMD ["node", "wserver/server.mjs"]

FROM nginx:stable-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
