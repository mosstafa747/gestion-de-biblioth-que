# Library Management System Microservices

A production-ready, highly decoupled microservices-based Library Management System designed with Node.js, Express, MongoDB, JWT auth, and containerized via Docker.

## Project Structure

```
/library-system (Workspace Root)
  ├── shared/                   # Common utilities (logger, error classes, middlewares)
  ├── auth-service/             # Port 5001 - Auth, Session management, JWT Refresh flow
  ├── user-service/             # Port 5002 - User profile management & CRUD
  ├── book-service/             # Port 5003 - Book catalog & inventory stock checks
  ├── borrow-service/           # Port 5004 - Borrowing operations, return fine calculations
  ├── notification-service/     # Port 5005 - User notifications & event tracking
  ├── docker-compose.yml        # Orchestration configuration
  ├── package.json              # Monorepo workspaces coordinator
  └── README.md                 # Operations manual
```

---

## Service Catalog

### 1. Auth Service (Port 5001)
- **Database**: `auth_db`
- **Role**: Handles user registrations, credential checking via `bcryptjs`, and issues/refreshes JWT access tokens.
- **Key Security**: Incorporates IP-rate limiting (30 requests/15 mins on auth, 100 general).

### 2. User Service (Port 5002)
- **Database**: `user_db`
- **Role**: Serves as the primary source of truth for user data (member, librarian, admin profiles). Supports soft deletes.
- **Inter-service API**: Exposes internal keys (`x-internal-key` header) endpoints for `auth-service` lookup checks.

### 3. Book Service (Port 5003)
- **Database**: `book_db`
- **Role**: Manages the book catalog and available inventory stock.
- **Inter-service API**: Exposes patch routes allowing stock changes via internal service key.

### 4. Borrow Service (Port 5004)
- **Database**: `borrow_db`
- **Role**: Coordinates book borrowing and return flows. Ensures one active borrow per book/user pair. Automatically updates book stock via `book-service` REST calls and schedules async notifications.

### 5. Notification Service (Port 5005)
- **Database**: `notification_db`
- **Role**: Stores notification history for member activities.

---

## Endpoint Map

### Authentication Service (`auth-service`)
- `POST /auth/register` (Public) - Register a user profile.
- `POST /auth/login` (Public) - Login with email & password. Returns access/refresh token pair.
- `POST /auth/refresh` (Public) - Re-issue access tokens using refresh token.
- `POST /auth/logout` (Public) - Revoke refresh token.
- `GET /auth/me` (Authenticated) - Fetch decoded session token data.

### User Service (`user-service`)
- `GET /users` (Admin, Librarian) - Paginated, filtered & searchable users list.
- `GET /users/:id` (Admin, Librarian) - Find user by ID.
- `PUT /users/:id` (Admin only) - Update user profile.
- `PATCH /users/:id/role` (Admin only) - Set user role (`member`, `librarian`, `admin`).
- `DELETE /users/:id` (Admin only) - Soft-delete (deactivate) user.
- `GET /users/me` (Authenticated) - Get current user profile.
- `PUT /users/me` (Authenticated) - Update current user profile.

### Book Service (`book-service`)
- `GET /books` (Public) - Paginated search and filters (title, author, category, available).
- `GET /books/:id` (Public) - Get specific book details.
- `POST /books` (Admin, Librarian) - Add a book.
- `PUT /books/:id` (Admin, Librarian) - Update book catalog entry.
- `DELETE /books/:id` (Admin, Librarian) - Remove book from catalog (only if none borrowed).
- `PATCH /books/:id/stock` (Admin, Librarian, or Internal Key) - Increment or decrement stock.

### Borrow Service (`borrow-service`)
- `POST /borrows` (Member, Librarian, Admin) - Borrow an available book copy.
- `GET /borrows` (Librarian, Admin) - View all borrows records.
- `GET /borrows/:id` (Authenticated) - View borrow record by ID.
- `GET /borrows/user/:userId` (Authenticated) - View list of user borrows.
- `PATCH /borrows/:id/return` (Member, Librarian, Admin) - Return a book. Automatically calculates overdue fines ($1/day).
- `PATCH /borrows/:id/status` (Librarian, Admin) - Manually set status.

### Notification Service (`notification-service`)
- `POST /notifications` (Internal Key or Admin) - Create notification log.
- `GET /notifications` (Authenticated) - List own notifications.
- `GET /notifications/:id` (Authenticated) - View notification.
- `PATCH /notifications/:id/read` (Authenticated) - Mark alert as read.
- `DELETE /notifications/:id` (Authenticated) - Clear notification.

---

## Environment Configuration

Create a `.env` file in each service directory (templates are provided in `.env.example`).

| Variable Name | Description | Default Development Value |
| :--- | :--- | :--- |
| `PORT` | Local service port | (Different per service, e.g. 5001-5005) |
| `MONGODB_URI` | Connection string | `mongodb://localhost:27017/<service_db_name>` |
| `JWT_SECRET` | Secret key for signing Access Tokens | `super_secret_jwt_key_change_me` |
| `JWT_REFRESH_SECRET` | Secret key for signing Refresh Tokens | `super_secret_jwt_refresh_key_change_me` |
| `INTERNAL_SERVICE_KEY` | Header key validating service REST calls | `secret_internal_microservice_key_123` |
| `USER_SERVICE_URL` | Route mapping for auth checking | `http://localhost:5002` |
| `BOOK_SERVICE_URL` | Route mapping for book inventory | `http://localhost:5003` |
| `NOTIFICATION_SERVICE_URL`| Route mapping for alerts logs | `http://localhost:5005` |

---

## Running the Application

### 1. Locally (Development Mode)
First, make sure a local MongoDB database is running on `mongodb://localhost:27017`.

```bash
# Bootstrap workspaces and install all dependencies
npm run bootstrap

# Start all microservices concurrently in development nodemon mode
npm run dev:auth & npm run dev:user & npm run dev:book & npm run dev:borrow & npm run dev:notification
```

### 2. Using Docker Compose (Recommended)
This starts all microservices and a MongoDB server, resolving network bindings automatically:

```bash
# Build images and launch services
docker-compose up --build -d

# Check service logs
docker-compose logs -f
```

---

## Testing

A comprehensive integration test script is included to test end-to-end user register/login, cataloging, borrowing, stock updates, returning, and alert history.

Make sure services are running (e.g., via Docker Compose) and run:

```bash
# Run integration suite
npm run test
```

---

## Example Request Payloads

### Registration: `POST /auth/register`
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePassword123"
}
```

### Login Response: `POST /auth/login`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "603d6d3c0b1178345cbb6d8a",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "member"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5c..."
  }
}
```

---

## Azure Deployment Guide

This repository is ready to build and run on Microsoft Azure using **Azure Container Apps (ACA)** or **Azure App Service**.

### Architecture Mapping in Azure
1. **Azure Cosmos DB for MongoDB**: Set up a Cosmos DB instance configured for MongoDB API. Create 5 distinct collections (databases): `auth_db`, `user_db`, `book_db`, `borrow_db`, and `notification_db`.
2. **Azure Container Registry (ACR)**: Build and push the Dockerfiles to ACR.
3. **Azure Container Apps (ACA)**: Deploy each service as an independent container app. 
   - Expose external ingress *only* on `auth-service`, `user-service`, `book-service`, and `borrow-service` if needed, or shield user-service / notification-service internally inside the VNet.

### Deployment Commands (Azure CLI)

```bash
# 1. Login to Azure
az login

# 2. Create resource group
az group create --name library-rg --location eastus

# 3. Create Container Registry (ACR)
az acr create --resource-group library-rg --name libraryregistry --sku Basic

# 4. Build and push Docker images to ACR
az acr build --registry libraryregistry --image auth-service:latest -f auth-service/Dockerfile .
az acr build --registry libraryregistry --image user-service:latest -f user-service/Dockerfile .
az acr build --registry libraryregistry --image book-service:latest -f book-service/Dockerfile .
az acr build --registry libraryregistry --image borrow-service:latest -f borrow-service/Dockerfile .
az acr build --registry libraryregistry --image notification-service:latest -f notification-service/Dockerfile .

# 5. Create Cosmos DB instance and update service environment connection secrets inside Azure Portal or Container App settings.
```

### Azure Environment Overrides
When deploying, make sure to override the environment variables on the Container Apps:
- `MONGODB_URI`: Point to your Azure Cosmos DB connection string (e.g., `mongodb://<cosmos-name>:<key>@<cosmos-name>.mongo.cosmos.azure.com:10255/<service-db>?ssl=true`).
- Inter-service URLs: Set them to the Azure FQDN of the deployed Container Apps (e.g. `BOOK_SERVICE_URL=http://library-book-service.internal.eastus.azurecontainerapps.io`).
- Keep `INTERNAL_SERVICE_KEY` secret.
