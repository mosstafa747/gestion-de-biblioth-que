FROM node:18-alpine

WORKDIR /usr/src/app

# Copy shared utilities first
COPY shared ./shared

# Copy service packages and install production dependencies
COPY auth-service/package*.json ./auth-service/
RUN cd auth-service && npm install --omit=dev

# Copy service source code
COPY auth-service ./auth-service

# Expose microservice port
EXPOSE 5001

# Run service
CMD ["node", "auth-service/server.js"]
