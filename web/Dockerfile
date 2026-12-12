FROM node:24-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM nginxinc/nginx-unprivileged:alpine AS runtime
LABEL org.opencontainers.image.source="https://github.com/wyrmrss/WyrmRSS"
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template

USER nginx

ENV WYRM_WEB_PORT=3000
ENV WYRM_BACKEND_URL=http://wyrm-server:3001

EXPOSE 3000

