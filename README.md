# bun-react-tailwind-shadcn-template

To install dependencies:

```bash
bun install
```

To start a development server:

```bash
bun dev
```

To run for production:

```bash
bun start
```

This project was created using `bun init` in bun v1.2.20. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.


# Goal

this is a fullstack project created with bun. let's think how to create a boilerplate with the following: typesafety since db, shared models between api and client. we can use trpc, hono, whatever.
I am thinking of hono, drizzle and zod. no trpc.
the goal is to achieve something similar to create-t3-app without nextjs magic and easier deployment

## Summary of what I have so far for a Fullstack Boilerplate Architecture

Key Decisions

- ✅ Direct schema imports OK: Frontend can import type { User } from '../../db/schema' - bundler only includes types,
not runtime code
- ✅ Bun.serve + Hono integration: Mount Hono app at /api/* route using api.fetch
- ✅ Route structure: Bun handles /api prefix, Hono sees clean routes (/users, /posts)

Integration Pattern

```typescript
  // Bun.serve setup
  serve({
    routes: {
      "/*": index,           // Frontend
      "/api/*": api.fetch,   // Hono API
    }
  })

  // Hono app
  const api = new Hono()
    .route('/api/posts', postRoutes) // I had to add api prefix for some reason
```

```md
/
├── server/         # Backend implementation (api routes, drizzle); depends on domain
├── domain/         # Pure business logic & contracts (Pure TypeScript/Zod schemas (no framework dependencies))
├── client/         # Frontend application (use hono client); depends on domain
├── marketing/      # Static genereated landing page, blog posts, about, pricing, etc
├── shared/         # Cross-cutting utilities (Things that genuinely need to be identical on both sides and/or non domain specific)
└── infra/          # Deployment & tooling (ci/cd). Might not be needed, deployment is just running the single Bun app
└── scripts/        # One off/adhoc scripts ( I added this new one)
└── index.tsx       # Single Bun entry point (serves API, frontend and marketing static pages)

where root index.tsx is the entrypoint and would look like:
// This is the single entry point that:
// 1. Sets up Bun.serve()
// 2. Mounts Hono API at /api/*
// 3. Serves React app for all other routes
// 4. Handles static assets

Tech Stack
  - Runtime: Bun (instead of Node.js)
  - API Framework: Hono with RPC mode
  - Database: SQLite with Drizzle ORM. enable the standard performance stuff: WAL, busy_timeout, synchronous = NORMAL, strict mode
  - Validation: Zod schemas
  - Frontend: React with TypeScript (user hono client + tanstack query)
  - Type Safety: End-to-end from DB to client
  - Auth: better-auth
  - Background jobs, scheduling and cron: PlainJob - https://github.com/justplainstuff/plainjob
  - OpenApi: Hono Zod OpenAPI, Hono Swagger UI

Notes:
- error tracking - when error I will telegram myself, KISS
- for logs, add request logging with response times (add a middleware)
- email service is an external dependency, can think of it later. maybe resend
- analytics can easily be integrated with any provider, posthog, GA, etc
```

# TODO:
consider this:

  Option 3: Queue-only in API
  - API only adds jobs to queue (queue.add())
  - Separate worker process only runs workers (worker.start())
  - Pros: Clean separation, API stays fast
  - Cons: Need two processes

  For your use case, I'd suggest Option 3 since:
  - API can still emit jobs (just queue.add(), minimal logging)
  - Worker process handles all the verbose scheduling/processing
  - You get the benefits of separation without losing job emission capability

  Want me to split it into:
  - index.tsx - API server + job queue (no workers)
  - worker.ts - Separate worker process for job processing

and also how to remove the verbose logging of plainjob.
or just write my own.

- add better auth
- add static pages for marketing
