FROM node:18-alpine

WORKDIR /usr/src/app

# Copy shared utilities first
COPY shared ./shared

# Copy service packages and install production dependencies
COPY notification-service/package*.json ./notification-service/
RUN cd notification-service && npm install --omit=dev

# Copy service source code
COPY notification-service ./notification-service

# Expose microservice port
EXPOSE 5005

# Run service
CMD ["node", "notification-service/server.js"]
