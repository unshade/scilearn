# syntax=docker/dockerfile:1
# Base images are pinned by digest (Dependabot keeps them current).
FROM node:22-bookworm-slim@sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070 AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
COPY . .
ENV ASTRO_TELEMETRY_DISABLED=1
RUN pnpm build

# The site is fully static (ADR 0006): a single static binary serves dist/.
FROM ghcr.io/static-web-server/static-web-server:2.44.4@sha256:9816c7236b4ff2b591f0866870943efd56887803bf6fd4e7d7195790933b58d9 AS sws

# distroless/static: no shell, no package manager, no libc.
FROM gcr.io/distroless/static-debian12:nonroot@sha256:afa5c872c891853ca7fcf1f12c3edb23f7eeef36189728842dd51042ff57f7ab
COPY --from=sws /static-web-server /static-web-server
COPY --from=build /app/dist /public
COPY sws.toml /etc/sws.toml
ENV SERVER_HOST=0.0.0.0 \
    SERVER_PORT=4321 \
    SERVER_ROOT=/public \
    SERVER_HEALTH=true \
    SERVER_COMPRESSION=true \
    SERVER_CONFIG_FILE=/etc/sws.toml \
    SERVER_SECURITY_HEADERS=true \
    SERVER_ERROR_PAGE_404=/public/404.html \
    SERVER_LOG_LEVEL=info
USER 65532:65532
EXPOSE 4321
ENTRYPOINT ["/static-web-server"]
