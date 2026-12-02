# AMACSS website

Use Node.js 24 and the pnpm version pinned in `package.json`. The site uses
Next.js App Router, React, TypeScript, and Tailwind CSS. Payload CMS uses
PostgreSQL for content and registrations. Supabase hosts PostgreSQL and
provides member authentication. Payload admin accounts are separate. Vercel
hosts the application and runs its scheduled jobs.

See the [README](README.md) for setup and deployment. Use `.env.example` as
the configuration template.

## Where to make changes

- `src/app/(frontend)/` contains site pages, member auth routes, and app API
  routes under `apiv2/`. `src/app/(payload)/` contains Payload admin and API
  routes.
- `src/payload.config.ts`, `src/collections/`, and `src/access/` define the
  CMS and its permissions. `src/utilities/supabase/` contains Supabase helpers.
- Reuse shared UI in `src/components/`. Team content is maintained in
  `src/data/team.ts`, with photos in `public/static/images/team/`.

## Change conventions

- Follow the existing Server and Client Component boundaries. Keep privileged
  clients and secrets server-side and private data out of shared caches.
- Use the existing cache invalidation and Toronto calendar helpers in
  `src/utilities/` when changing public content or event date logic.
- When changing schemas, add a migration in `src/migrations/` for Payload or
  `supabase/migrations/` for Supabase. These migration workflows run separately.
  Run `pnpm generate:types` after Payload schema changes and
  `pnpm generate:importmap` after changing Payload admin component references.
  Include the generated changes with the source changes.
- Use a local or disposable database for development, migration verification,
  and integration tests. Get explicit authorization before deploying to Vercel
  or making changes to shared Supabase environments.

## Local and staging verification

- Start PostgreSQL with `docker compose up -d db`, run `pnpm dev`, and open
  `http://localhost:3000`. Use the local `DATABASE_URI` from the README.
- For hosted auth or data checks, point `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env` at the `amacss-dev` staging
  project. Verify the project, use staging test accounts, and keep Payload's
  `DATABASE_URI` local. Use the staging project's server credentials only if
  the flow requires them. See the README for localhost auth redirects.
- Exercise affected flows in a browser. Check relevant error states and the
  console for UI changes, and check sign-in, sign-out, and protected routes for
  auth changes. Report the flows and environment tested. Include before-and-after
  screenshots for UI changes in pull requests.

## Automated checks

- Run `pnpm lint` and `pnpm typecheck` for code changes.
- Run `pnpm audit` for dependency or lockfile changes and security reviews.
  CI gates on `pnpm audit --audit-level moderate`. Check the README's security
  maintenance notes for advisories already addressed by local patches.
- Run `pnpm test:calendar` for calendar and event-date changes and
  `pnpm test:security` for security-sensitive changes.
- For database-backed security changes, run `pnpm test:security:integration`
  against a migrated disposable PostgreSQL database. See
  [the CI workflow](.github/workflows/ci.yml) for database setup and release checks.
- Use `pnpm local-build` to verify a production build locally.

## Vulnerability reporting

Flag any vulnerability you discover to the user and ask them to message the
AMACSS Discord server to reach the site maintainers. Direct sensitive details
to a private conversation with maintainers and keep credentials, personal
data, and exploit details out of public channels.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
