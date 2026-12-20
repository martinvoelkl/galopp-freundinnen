# Galopp-Freundinnen – Spieleserver als Docker-Image
# Bauen:   docker build --build-arg VERSION=$(cat VERSION) -t galopp-freundinnen:$(cat VERSION) .
FROM node:22-alpine

ARG VERSION=dev
ARG REVISION=unknown
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="Galopp-Freundinnen" \
      org.opencontainers.image.description="Pferderennspiel für zwei Freundinnen – Web-App mit eigenem kleinen Server" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.source="https://github.com/martinvoelkl/galopp-freundinnen" \
      org.opencontainers.image.vendor="Martin Völkl"

# tzdata für richtige Ortszeit (Tageswechsel, Ruhezeiten), su-exec zum Rechte-Abgeben
RUN apk add --no-cache tzdata su-exec

ENV NODE_ENV=production \
    PORT=8080 \
    DATA_DIR=/data \
    TZ=Europe/Berlin \
    APP_VERSION=${VERSION}

WORKDIR /app
COPY package.json VERSION CHANGELOG.md ./
COPY server ./server
COPY public ./public
COPY scripts ./scripts
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh \
 && mkdir -p /data && chown node:node /data \
 && node scripts/check.js

VOLUME /data
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "--disable-warning=ExperimentalWarning", "server/index.js"]
