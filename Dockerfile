FROM node:22-alpine AS package
WORKDIR /site
COPY src/pages/ src/pages/
COPY reviews/ reviews/
COPY assets/ assets/
COPY scripts/preview.mjs scripts/pages.mjs scripts/
RUN node scripts/preview.mjs

FROM nginx:stable-alpine
COPY --from=package /site/preview/ /usr/share/nginx/html/
