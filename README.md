# AMACSS website

> **Web redesign in progress.** Target `web-redesign` for all redesign pull
> requests. Once the redesign is complete, merge `web-redesign` into `main`.

AMACSS's website uses Next.js, TypeScript, Payload CMS, PostgreSQL, and Supabase.
Payload manages events, resources, and registrations. Supabase provides member
accounts and points. Team content is maintained in code.

## Local development

1. Use Node.js 24 and the pnpm version pinned in `package.json`. Run `pnpm install`.
2. Copy `.env.example` to `.env` and fill in the database, Payload secret, and
   Supabase settings. See [Supabase setup](#supabase-setup) for account setup.
3. Start the local database with `docker compose up -d db`. Its connection string
   is `postgres://amacss_dev:amacss_dev@localhost:5555/amacss_dev`.
4. Run `pnpm dev` and open `http://localhost:3000`. Payload admin is at `/admin`;
   its accounts are separate from Supabase member accounts.

The development event preview reads production content from `www.amacss.org`.
Use a local database for development writes. Configure all `S3_*` variables when
using remote media storage; without them Payload uses local upload storage.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm local-build
```

For a production build locally, run `pnpm local-build` followed by `pnpm start`.

## Deployment

1. Confirm the target environment and set Vercel to Node.js 24.x. Configure
   environment variables from `.env.example` and keep server secrets out of
   `NEXT_PUBLIC_*` variables. Check for a Vercel Build Command override.
2. Apply pending SQL files in `supabase/migrations/` in order, once per target
   database. These migrations manage member profiles, access policies, points,
   and verification.
3. Check Payload migration status with `pnpm migrate:status`. Reconcile any
   unexpectedly pending historical migrations before applying changes. With the
   target environment's `DATABASE_URI` and `PAYLOAD_SECRET`, run
   `NODE_ENV=production pnpm migrate`. Use the Supabase direct connection or
   session pooler with the database owner or an appropriately privileged server
   role. Apply pending migrations separately to staging and production as needed.
   Vercel builds run neither migration workflow.
4. Set `CRON_SECRET` for the production cron in `vercel.json`. The job calls
   `/apiv2/events/unpin-past` daily at 10:00 UTC and assigns the `PAST` ribbon
   after an event's final Toronto calendar day.
5. After deployment, verify team photos, member sign-in and sign-out, protected
   pages, and admin content edits.

## Supabase setup

- Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  (or the anon key). Keep `SUPABASE_KEY` / `SUPABASE_SECRET_KEY` server-only.
- Enable email/password sign-in and disable Supabase's built-in email confirmation.
  This app verifies UofT email ownership separately before event registration.
- Configure the production Site URL and allow `/auth/callback` and `/auth/recovery`
  redirects on the production domain and `http://localhost:3000`. Configure
  Supabase email delivery for password resets.
- Existing Payload accounts are not automatically migrated into Supabase Auth.
  Member emails must use `utoronto.ca` or one of its subdomains.

## Content and caching

- Edit team members, roles, bios, links, and departments in `src/data/team.ts`.
  Photos belong in `public/static/images/team/`. Deploy to publish changes.
- Team collections are no longer registered in Payload. Their old database tables
  are empty and retained with the historical migrations.
- Public event lists, details, sidebar events, calendar queries, and event tags
  use on-demand revalidation. Payload creates, edits, and deletes invalidate
  the relevant caches. Changes to event tags, ribbons, or media also invalidate
  cached events.
- Resources, resource tags, and the public leaderboard use a 24-hour cache.
  Payload changes also invalidate cached resources and resource tags.
- Private account and registration data are not shared-cache entries. Signed-in
  members' personal leaderboard points and rank are read live.
- Events remain pinned through their final calendar day in Toronto. Display logic
  and daily database cleanup account for `endDate` and daylight saving changes.

## Team data cleanup

The cleanup script defaults to a read-only audit. `--retire-current` includes the
current backend roster only after verifying that production serves every local
photo and that the retired Payload collection APIs return 404.

```sh
node --env-file=.env scripts/cleanup-team-history.mjs
node --env-file=.env scripts/cleanup-team-history.mjs --retire-current
```

Add `--apply` to execute an audited plan. Deleted-row metadata and storage progress
are saved under `/tmp/amacss-team-cleanup-<timestamp>/`. Storage deletions are
permanent; the metadata backup does not contain the image files. Resume an
interrupted storage cleanup from its saved manifest:

```sh
node --env-file=.env scripts/cleanup-team-history.mjs --resume '/path/to/plan.json' --apply
```

Resume verifies the project, bucket, and current references, and skips completed
batches. These scripts require Node 20.12+ and installed project dependencies.

## Security maintenance

Run `pnpm audit` for dependency changes and security reviews. CI runs
`pnpm audit --audit-level moderate` and `pnpm test:security`. Run
`pnpm test:security:integration` against a migrated, disposable local PostgreSQL
database. The CI workflow uses dummy S3 credentials to exercise the storage
schema without uploading files.

- Keep Payload, Next.js, and React compatibility in mind when updating the
  lockfile. The pnpm overrides address advisories in transitive dependencies.
- The Monaco and Payload UI patches load the editor and its worker locally and
  use the patched DOMPurify dependency. The deepmerge patch prevents prototype
  poisoning and has a regression test against Payload's installed copy.
  `pnpm audit` may still report the low-severity deepmerge advisory because the
  registry cannot see the local patch. Retire patches and overrides when
  upstream dependencies include the fixes.
- Payload's private tables use row-level security and restrict Supabase Data API
  access. The Supabase profile-read migration restores server and signed-in
  profile reads while retaining profile row-level security.
- Registration uploads have a 4 MB request limit and accept up to three
  JPEG, PNG, or WebP images of up to 3 MB each. The app re-encodes images as
  WebP. Seminar uploads require an admin account and accept up to ten PDF,
  Markdown, text, or image files within the same request limit.
