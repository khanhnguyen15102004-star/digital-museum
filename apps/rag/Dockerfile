FROM node:22-alpine AS build
WORKDIR /app
RUN npm i -g pnpm@10
COPY package.json pnpm-workspace.yaml ./
RUN pnpm install
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
RUN npm i -g pnpm@10
COPY package.json pnpm-workspace.yaml ./
RUN pnpm install --prod
COPY --from=build /app/dist ./dist
EXPOSE 8090
CMD ["node", "dist/main.js"]
