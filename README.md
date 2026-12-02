# Storefront Backend API

A RESTful API for an online store, with user, product, and order functionality. Built with Node.js, Express, TypeScript, and PostgreSQL.

## Prerequisites

- Node.js and npm installed
- PostgreSQL installed and running

## Installation and configuration

1. Open a terminal in the project directory.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create two databases in PostgreSQL:

   - `storefront_dev` — development
   - `storefront_test` — testing

   PostgreSQL uses port `5432` by default. If your installation uses a different port, update the database configuration in the project.

4. Create a `.env` file in the project root:

   ```env
   POSTGRES_HOST=127.0.0.1
   POSTGRES_DB=storefront_dev
   POSTGRES_TEST_DB=storefront_test
   POSTGRES_USER=your_postgres_username
   POSTGRES_PASSWORD=your_postgres_password
   ENV=dev
   BCRYPT_PASSWORD=your_secret_key
   SALT_ROUNDS=10
   TOKEN_SECRET=your_jwt_secret_key
   ```

   Replace `your_postgres_username` and `your_postgres_password` with your local PostgreSQL credentials. Do not share or commit the `.env` file to GitHub.

5. Run the migrations to create the tables:

   ```bash
   npx db-migrate up
   ```

## Run the application

Start the development server:

```bash
npm run watch
```

The backend will be available at `http://localhost:3000` (port `3000`).

## Run the tests

```bash
npm run test
```

Before running the tests, make sure the `storefront_test` database exists and the environment configuration is correct.

## Project structure

- `src/models/` — models and database queries.
- `src/handlers/` — routes, handlers, and middleware.
- `src/tests/` — unit and integration tests.
- `migrations/` — database migrations.
