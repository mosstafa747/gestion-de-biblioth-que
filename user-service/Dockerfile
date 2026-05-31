FROM node:18-alpine

WORKDIR /usr/src/app

# Copy shared utilities first
COPY shared ./shared

# Copy service packages and install production dependencies
COPY user-service/package*.json ./user-service/
RUN cd user-service && npm install --omit=dev

# Copy service source code
COPY user-service ./user-service

# Expose microservice port
EXPOSE 5002

# Run service
CMD ["node", "user-service/server.js"]
