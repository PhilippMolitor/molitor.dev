# Coolify terminates TLS and proxies to this Node server.
# Node and pnpm come from mise.toml.

FROM ghcr.io/jdx/mise:2026.10.4-debian AS build

RUN apt-get update \
	&& apt-get install -y --no-install-recommends libatomic1 \
	&& rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY mise.toml ./
RUN mise trust && mise install

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN mise exec -- pnpm install --frozen-lockfile

COPY . .

RUN mise exec -- pnpm run build \
	&& mise exec -- pnpm prune --prod

FROM node:26-bookworm-slim

RUN apt-get update \
	&& apt-get install -y --no-install-recommends fontconfig fonts-dejavu-core \
	&& rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production \
	HOST=0.0.0.0 \
	PORT=3000 \
	PROTOCOL_HEADER=x-forwarded-proto \
	HOST_HEADER=x-forwarded-host

COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
	CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "build"]
