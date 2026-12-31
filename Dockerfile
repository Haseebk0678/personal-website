FROM nginx:stable-alpine
COPY index.html books.html 404.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY reviews/ /usr/share/nginx/html/reviews/
