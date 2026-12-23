FROM docker.io/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

FROM docker.io/library/node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000
COPY --from=build /app/dist/mon-projet ./dist/mon-projet
USER node
EXPOSE 4000
CMD ["node", "dist/mon-projet/server/server.mjs"]
