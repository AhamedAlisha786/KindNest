# syntax=docker/dockerfile:1

# --- Stage 1: Build ---
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite embeds VITE_* variables at build time
ARG VITE_API_BASE_URL=http://localhost:8080
ARG VITE_CHAT_API_URL=http://localhost:8081/api/chat
ARG VITE_UPLOAD_BASE_URL
ARG VITE_WEBSOCKET_URL
ARG VITE_RAZORPAY_KEY_ID
ARG VITE_DONATION_TEST_MODE=true
ARG VITE_DONATION_DEMO_MODE=false

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_CHAT_API_URL=${VITE_CHAT_API_URL} \
    VITE_UPLOAD_BASE_URL=${VITE_UPLOAD_BASE_URL} \
    VITE_WEBSOCKET_URL=${VITE_WEBSOCKET_URL} \
    VITE_RAZORPAY_KEY_ID=${VITE_RAZORPAY_KEY_ID} \
    VITE_DONATION_TEST_MODE=${VITE_DONATION_TEST_MODE} \
    VITE_DONATION_DEMO_MODE=${VITE_DONATION_DEMO_MODE}

RUN npm run build

# --- Stage 2: Runtime ---
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
