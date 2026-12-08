# Testing

`npm test` runs the integration suite in `test/` with Vitest and supertest. Tests send real HTTP requests to the Express app (`src/app.ts`) without starting a server. Routes, validation, error handling, Prisma and PostgreSQL are all real. Only Firebase `verifyIdToken` is mocked: the bearer token value becomes the user id, so `Authorization: Bearer user-a` authenticates as user `user-a`.

## Test database

Tests run against a dedicated local PostgreSQL database, never the development database in `.env`.

1. Install and start PostgreSQL (macOS, Homebrew):

   ```sh
   brew install postgresql@17
   brew services start postgresql@17
   ```

2. Create the test database:

   ```sh
   /opt/homebrew/opt/postgresql@17/bin/createdb han_chau_test
   ```

3. Configure it:

   ```sh
   sed "s/YOUR_USERNAME/$(whoami)/" .env.test.example > .env.test
   ```

   `.env.test` holds only `DATABASE_URL` and is git-ignored. Homebrew PostgreSQL uses your macOS username with no password; adjust user, password or port if your PostgreSQL differs. The database name must end with `_test`: the suite refuses to reset any other database.

## How a run works

- Before the suite, `prisma migrate deploy` applies the real migrations to the test database.
- Before each test, every table except `_prisma_migrations` is truncated, so each test starts from an empty database and test order doesn't matter. Tests create the rows they need with `prisma`.
- Test files run one at a time because they share the database.
