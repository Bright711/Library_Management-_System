# Library Management API

NestJS REST API and PostgreSQL database for the LibraryHub client.
Prisma models and SQL migrations live in `prisma/`.

## Local development

Requirements: Node.js 20+ and Docker with Compose.

1. Copy `.env.example` to `.env`. Set `JWT_SECRET` to a random value of at least 32 characters. To enable admin features, set both `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD`.
2. Start PostgreSQL: `docker compose up -d database`
3. Install packages: `npm ci`
4. Apply the Prisma migration and seed the database: `npm run db:migrate` then `npm run seed`
5. Start the API: `npm run start:dev`
6. In another terminal, start the client from `../client` with `npm ci` and `npm run dev`.

The API is available at `http://localhost:3000/api`; health check: `/api/health`.
The development Vite server proxies `/api` to the local API. The seed command
creates the catalog and, when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, an
administrator account. Anyone can register a regular user through the client.

Run `npm run prisma:generate` to regenerate the Prisma client after schema
changes. Development uses `prisma migrate dev`; deployments use `prisma migrate
deploy` through the container startup command. The API itself does not mutate
the schema at startup.

## Production / deployment

Deploy the backend container from this directory on any container platform and
provide:

- `DATABASE_URL`: PostgreSQL connection URL for a persistent managed database.
- `DATABASE_SSL=true` when the provider requires TLS. Certificate validation
  remains enabled.
- `JWT_SECRET`: private random value with at least 32 characters.
- `CLIENT_ORIGIN`: comma-separated allowed frontend origins, without trailing
  slashes.
- `PORT`: port supplied by the platform (defaults to `3000`).
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: optional; set both to create the initial
  administrator when the container seeds the database.

The container applies Prisma migrations and seeds sample books before starting.
Set the client build variable `VITE_API_URL` to the public backend URL ending
in `/api` (for example `https://api.example.com/api`), then deploy the client
as a static Vite build. If the client and API share an origin, `/api` is a
suitable value. Configure `CLIENT_ORIGIN` to the deployed client origin.

Use a persistent PostgreSQL service for production; the included Compose
database uses a named volume for local development.

If upgrading a database created by the earlier TypeORM setup, back it up first.
The initial Prisma migration uses `IF NOT EXISTS` for its tables and indexes so
it can register the existing compatible schema without dropping its data.

## API summary

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/books`, `GET /api/books/:id`
- Admin: `POST`, `PATCH`, and `DELETE /api/books/:id`
- Authenticated: `POST /api/borrow-requests`, `GET /api/borrow-requests`
- Admin: `PATCH /api/borrow-requests/:id`
- Authenticated: `POST /api/bookings`; admin `GET /api/bookings`; owners/admins
  `DELETE /api/bookings/:id`
- Authenticated: `POST /api/books/:id/reviews`
- `GET /api/health`

Authenticated routes require `Authorization: Bearer <access_token>`. Public
registration always creates a regular user; administrator accounts are seeded
from environment variables and roles are never accepted from registration
requests.
