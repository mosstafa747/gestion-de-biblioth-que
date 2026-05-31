FROM node:18-alpine

WORKDIR /usr/src/app

# Copy shared utilities first
COPY shared ./shared

# Copy service packages and install production dependencies
COPY borrow-service/package*.json ./borrow-service/
RUN cd borrow-service && npm install --omit=dev

# Copy service source code
COPY borrow-service ./borrow-service

# Expose microservice port
EXPOSE 5004

# Run service
CMD ["node", "borrow-service/server.js"]
