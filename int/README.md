# Mini Baking Shop

A small, single-shop ordering app with a React storefront and a Spring Boot REST API backed by MySQL.

## Project structure

```text
backend/                 Spring Boot application
  src/main/java/com/minibakeshop/
    config/               Security, CORS, and sample data
    controller/           REST endpoints
    dto/                  Validated request and response objects
    entity/               JPA entities
    exception/            Consistent API error handling
    repository/           Spring Data repositories
    service/              Ordering and catalog business rules
  src/test/               Basic service tests
frontend/                 React + Vite storefront and admin dashboard
  public/products/        Local product illustrations
```

## Implementation plan

1. Create the project structure and document local setup.
2. Implement the JPA model, repositories, service layer, REST endpoints, validation, and security.
3. Add API and service tests for pricing and order validation.
4. Build the responsive React catalog, cart, checkout, confirmation, and admin dashboard.
5. Seed the three initial products and provide local run instructions.

## Requirements

- Java 17 or later and Maven 3.9+
- Node.js 20 or later and npm
- MySQL 8+

## Run locally

1. Create a MySQL database and user:

   ```sql
   CREATE DATABASE mini_baking_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'bakeshop'@'localhost' IDENTIFIED BY 'bakeshop';
   GRANT ALL PRIVILEGES ON mini_baking_shop.* TO 'bakeshop'@'localhost';
   ```

2. In `backend`, set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` if your MySQL connection differs from the local defaults. The local admin login is `admin` / `change-me-local`; set `ADMIN_USERNAME` and `ADMIN_PASSWORD` to your own credentials before using it outside your computer. The default is for local development only.

3. Start the API from `backend` with `mvn spring-boot:run`. It listens on `http://localhost:8080`.

4. In another terminal, run `npm install` and `npm run dev` from `frontend`. Open `http://localhost:5173`.

5. To run backend tests, use `mvn test` in `backend`; to create a production frontend bundle, use `npm run build` in `frontend`.

The first API startup creates the schema and inserts the three sample products if the catalog is empty. Admin requests use HTTP Basic authentication; the UI includes a small admin area at `http://localhost:5173/#admin`.

## API overview

- `GET /api/products` and `GET /api/products/{id}` — public catalog
- `POST /api/orders` — place an order; prices are always loaded from the catalog on the server
- `/api/admin/products` and `/api/admin/orders` — HTTP Basic protected management endpoints
- `PATCH /api/admin/orders/{id}/status` — update order status

The database is intended for a single small shop. Schema auto-update is enabled for local development; use migrations, HTTPS, and managed secrets before a production deployment.
