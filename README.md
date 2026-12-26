# Blog API

A backend prototype for a blogging application using Hono on Cloudflare Workers, Prisma with PostgreSQL, and a shared Zod validation package.

## What's included

- User signup and signin endpoints with JWT issuance.
- Token checking in the blog router.
- Blog creation, author-scoped editing, listing and retrieval.
- Shared TypeScript input schemas for user and blog requests.

## Architecture

```mermaid
flowchart LR
    A[API client] --> B[Hono Worker]
    B --> C[User router]
    B --> D[Blog router]
    C --> E[Prisma + PostgreSQL]
    D --> E
    F[Shared Zod schemas] --> C
    F --> D
```

## Repository layout

- [backend](backend): Worker API, routes and Prisma schema.
- [common](common): reusable Zod validators and inferred TypeScript types.

## Development setup

Use a disposable PostgreSQL development database and a compatible Prisma Accelerate datasource. Install dependencies and generate the client:

```sh
cd backend
npm ci
npx prisma generate
```

Set local-only Wrangler bindings for `DATABASE_URL` and `JWT_SECRET` (for example via an untracked `.dev.vars` file). Apply the schema to your development database and run `npm run dev`. See the [backend README](backend/README.md) for its existing Wrangler commands.

## API overview

| Router | Method | Path within router |
| --- | --- | --- |
| User | POST | /signup |
| User | POST | /signin |
| Blog | POST | / |
| Blog | PUT | / |
| Blog | GET | /bulk |
| Blog | GET | /:id |

## Known limitations

This is an unfinished learning project, not a production-ready service. The current user implementation stores passwords without hashing. Do not use real credentials or expose it publicly until password hashing, JWT expiration, authorization tests, input/schema consistency and route configuration are addressed. A frontend is not part of this repository.
