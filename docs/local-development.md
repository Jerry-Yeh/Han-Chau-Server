# Local development

`npm run dev` runs the server against a local PostgreSQL database, `han_chau_dev`. It lives on the same PostgreSQL server as the test database (see `docs/testing.md`), but `npm test` never touches it.

## Setup

1. Install dependencies and generate the Prisma client:

   ```sh
   npm install
   npm run db:generate
   ```

2. Install and start PostgreSQL (macOS, Homebrew), if you haven't already:

   ```sh
   brew install postgresql@17
   brew services start postgresql@17
   ```

3. Create the development database:

   ```sh
   /opt/homebrew/opt/postgresql@17/bin/createdb han_chau_dev
   ```

4. Create `.env`. This overwrites an existing `.env`, so if you have one, edit its `DATABASE_URL` instead:

   ```sh
   sed "s/YOUR_USERNAME/$(whoami)/" .env.example > .env
   ```

   Set `GOOGLE_APPLICATION_CREDENTIALS` to the path of your Firebase service account key. The server starts without it, but requests that need sign-in return 401.

5. Check that Prisma targets the local database. The output must say `"han_chau_dev"` at `"localhost:5432"`:

   ```sh
   npx prisma migrate status
   ```

   It exits with an error until the migrations are applied in the next step.

6. Create the tables, then seed the Exercise catalog:

   ```sh
   npm run db:migrate
   npm run db:seed
   ```

7. Start the server:

   ```sh
   npm run dev
   ```

   `http://localhost:3000/api/exercises` should return the seeded Exercises.

## Production database

Never put the production (Supabase) `DATABASE_URL` in a laptop's `.env`: every `db:*` script and `npm run dev` use whatever database `.env` points at.

Production migrations run only through `npm run db:migrate:deploy`, as part of deploying. Locally, use `npm run db:migrate` to create a migration, then commit it.
