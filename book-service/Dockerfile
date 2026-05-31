FROM node:18-alpine

WORKDIR /usr/src/app

# Copy shared utilities first
COPY shared ./shared

# Copy service packages and install production dependencies
COPY book-service/package*.json ./book-service/
RUN cd book-service && npm install --omit=dev

# Copy service source code
COPY book-service ./book-service

# Expose microservice port
EXPOSE 5003

# Run service
CMD ["node", "book-service/server.js"]
