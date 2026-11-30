FROM node:22-alpine AS base

WORKDIR /app

# Install dependencies needed for better-sqlite3 native build if required
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["sh", "-c", "npm run seed && npm run start"]
