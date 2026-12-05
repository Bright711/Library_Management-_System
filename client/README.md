# LibraryHub client

## Local development

Copy `.env.example` to `.env.local` (the default `/api` URL uses the Vite proxy),
start the backend and PostgreSQL using the steps in `../backend/README.md`, then:

```sh
npm ci
npm run dev
```

## Deployment

Build with `VITE_API_URL` set to the deployed API origin ending in `/api`, for
example `https://api.example.com/api`, then run `npm run build`. Configure the
backend `CLIENT_ORIGIN` to the public origin serving this client.
