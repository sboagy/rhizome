# rhizome

Shared core infrastructure and code for TuneTrees and CubeFSRS PWA apps

## Database tools

Use Node.js 26 and psql 15 or newer. Inject `DB_URL` for local scripts or `DATABASE_URL` for backups through the operator's secret provider. The wrapper maps one PostgreSQL URI to a private child environment and rejects unsupported connection options. Local auth seeding also accepts `ALICE_TEST_PASSWORD` or `TEST_USER_PASSWORD`. Only the seed step reads it through psql's `\getenv` command. Never expand credentials into flags or diagnostics.

Include required TLS settings such as `sslmode=verify-full` and `sslrootcert` in the URI. The client does not inherit shell `PG*` settings. A socket directory can be encoded in the host or specified with `?host=%2Ftmp` when the authority is empty.

Run `node --test tests/*.test.mjs` for the isolated credential checks.

## Runbooks

- [Supabase Auth email with Resend SMTP](docs/supabase-auth-email.md)

## Package builds

Consumers install the committed `dist/` with `npm ci --ignore-scripts`.
They do not need to execute Rhizome or dependency installation scripts.

The **Build packaged dist** workflow installs with scripts disabled, explicitly
runs typecheck and build, verifies the package entry points, and uploads the
built output. Pull requests only validate; pushes to `main` also commit changed
`dist/` files in a separate job that has repository write access and runs no
package scripts. A manual run on `main` can refresh the output too.

Repository rules must allow `github-actions[bot]` to push the generated commit
to `main`; the workflow does not bypass branch protection. Bot pushes made with
`GITHUB_TOKEN` do not trigger another push workflow, preventing a build loop.
Wait for the workflow to finish and pin consumers to the resulting commit
containing the refreshed output, not the preceding source-only commit. No
consumer lockfiles are updated automatically. If a write is blocked, the build
artifact remains available, and the workflow fails rather than silently
claiming that the committed package is current.

To regenerate locally:

Use Node.js 26 (the version selected by `.nvmrc`) for development and package
builds. The available static checks are `npm run lint` and `npm run check`.

```sh
npm ci --ignore-scripts
npm run typecheck
npm run build
```

TypeScript 7 remains the typechecker; `@typescript/typescript6` supplies the
JavaScript compiler API required by the declaration generator. Keep this build
dependency until the generator no longer needs that API.

Commit `dist/` with source changes when a feature-branch consumer needs the new
package before merge. `npm run yalc:push` also explicitly builds before publishing
locally, but requires `yalc` to be installed separately. It is not a project
dependency because its current release depends on vulnerable `glob`. The optional
`prepare` lifecycle hook builds when Vite is available and propagates build
failures; consumers using `--ignore-scripts` never run it.
