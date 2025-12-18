FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
# El punto (.) significa "copia todo lo que está junto a mí"
COPY . /usr/share/nginx/html 
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]