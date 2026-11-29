FROM node:24-slim AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
COPY motor/package.json motor/
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci

FROM deps AS build-motor
COPY motor motor
RUN npm run build --if-present -w motor

FROM deps AS build-server
COPY --from=build-motor /app/motor motor
COPY server server
RUN npm run build -w server

FROM base AS production
ENV NODE_ENV=production EXEC_ENVIRONMENT=PROD
RUN apt-get update && apt-get install -y --no-install-recommends tini && rm -rf /var/lib/apt/lists/* \
    && addgroup --system arafit && adduser --system --ingroup arafit arafit \
    && mkdir -p /app/data && chown arafit:arafit /app/data
COPY --from=deps /app/node_modules node_modules
COPY --from=deps /app/motor/node_modules motor/node_modules
COPY --from=deps /app/server/node_modules server/node_modules
COPY --from=build-motor /app/motor motor
COPY --from=build-server /app/server/dist server/dist
COPY package.json ./
COPY server/package.json server/

USER arafit
EXPOSE 3000
VOLUME /app/data
ENTRYPOINT ["tini", "--"]
CMD ["node", "server/dist/server"]
