FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build:cli

# Optional static site. The default image still runs the terminal story.
FROM build AS web-build
RUN npm run build:web

FROM nginx:alpine AS site
COPY --from=web-build /app/dist/site/ /usr/share/nginx/html/

FROM node:24-alpine AS cli
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
ENV FORCE_COLOR=1 LANGUAGE=en
CMD ["node", "dist/index.js"]
