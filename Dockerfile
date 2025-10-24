FROM node:22-bullseye

RUN mkdir /app

WORKDIR /app

VOLUME [ "/app" ]