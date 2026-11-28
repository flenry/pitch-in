# Pitch in

Free, ad-free volunteer sign-up sheets for school parents and club organisers: https://pitch-in.cedr1c.dev. Goals, acceptance checks and scope are in [PRODUCT.md](PRODUCT.md).

How it works: an organiser creates a sheet and gets a share link (`/s/<sheet>`) and a private organiser link (`/m/<sheet>/<key>`). A parent claims a place and gets a private link (`/s/<sheet>/me/<key>`) to swap or cancel. Private keys are random 256-bit values stored only as SHA-256 hashes. Claims lock the slot row in Postgres, so a slot is never overbooked.

## Run it

It uses Node 24 (24.13 or newer) and pnpm 10.33.0. If needed, install pnpm with `npm install --global pnpm@10.33.0`.

```sh
pnpm install --frozen-lockfile
```

Start local PostgreSQL (Docker with Compose required), export the local development URL and apply the committed migrations:

```sh
docker compose up -d --wait postgres
export DATABASE_URL=postgres://factory:factory@127.0.0.1:5432/factory
pnpm db:migrate
```

Production uses an independently configured `DATABASE_URL`. Keep it out of Git. Update the schema in `src/db/schema.ts`, run `pnpm exec drizzle-kit generate`, then commit the generated SQL and journal under `drizzle/`.

Run `pnpm dev` and open <http://localhost:3000>.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test            # unit tests; with DATABASE_URL set, also the Postgres tests (overbooking, swaps, limits)
pnpm build
pnpm exec playwright install chromium
```

In one terminal, start the production build with `COMMIT_SHA=$(git rev-parse HEAD) pnpm start`. In another, run `BASE_URL=http://localhost:3000 pnpm test:e2e`. Set `BASE_URL` to test another running instance.

The container uses Next.js standalone output and listens on port 3000. Set `COMMIT_SHA` when running it so `/api/health` can identify the release.
