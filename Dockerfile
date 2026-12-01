FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/
RUN npm install && npm --prefix server install && npm --prefix client install
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server/package*.json ./server/
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/src/db/naita_seed_data.json ./server/dist/db/naita_seed_data.json
COPY --from=builder /app/client/dist ./client/dist
RUN npm --prefix server install --omit=dev && mkdir -p /app/server/data /app/server/uploads
EXPOSE 8080
CMD ["node", "server/dist/index.js"]
