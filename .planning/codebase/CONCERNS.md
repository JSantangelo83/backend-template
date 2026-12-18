---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

# Codebase Concerns

**Analysis Date:** 2026-12-17

## Tech Debt

**Refresh tokens kept in memory (production blocker):**

- Issue: `AuthenticationModule.forRootAsync` is configured without a storage backend, so refresh tokens live in the in-memory store. The README states this blocks deployment: the authentication package refuses to start with `NODE_ENV=production` on in-memory stores unless `allowInMemoryStorage` is set.
- Files: `src/auth/auth.module.ts`, `src/shared/config/configuration.ts` (`NODE_ENV` enum), `README.md` ("Known caveats")
- Impact: Every restart logs out all users. With more than one instance, a refresh issued by one instance is unknown to the others. The app cannot run in production as configured.
- Fix approach: Implement a database-backed refresh token store (TypeORM entity plus migration, registered through the `@nestjs/authentication` storage contract) and register it in `AuthModule`. Add a test that a refresh token survives an app restart against the same database.

**Duplicate-email check is not race-safe:**

- Issue: `UsersService.create` checks `findByEmail` and then inserts. Two concurrent sign-ups with the same email both pass the check; the loser hits the `UQ_…` unique constraint and gets a 500.
- Files: `src/users/users.service.ts` (`create`), `src/users/users.typeorm.adapter.ts`, migration `src/database/typeorm/migrations/1797290168054-Createusers.ts`
- Impact: Inconsistent API responses (409 in the normal path, 500 in the race).
- Fix approach: Catch the driver's unique violation (Postgres `23505`) in the repository layer and rethrow `ConflictException`, or add a global exception filter that maps it.

**Unbounded user listing:**

- Issue: `findAll` returns every row with no pagination, filtering or ordering arguments.
- Files: `src/integrations/databases/typeorm/base.typeorm.ts` (`findAll`), `src/users/users.controller.ts` (`GET /users`), `src/users/users.service.ts` (`findAll`)
- Impact: Memory and response size grow with the user table. Only admins can call it, but an admin request can still load the whole table.
- Fix approach: Add `limit`/`offset` (or cursor) query DTOs validated with the existing Zod pipe, and enforce a maximum page size.

**Read-modify-write updates without a transaction:**

- Issue: `BaseTypeorm.update` uses `preload` then `save`, and `UsersService.update` does not check for email conflicts before saving.
- Files: `src/integrations/databases/typeorm/base.typeorm.ts` (`update`), `src/users/users.service.ts` (`update`)
- Impact: Changing your email to one already in use returns a 500 (unique violation) instead of a 409. Concurrent updates to the same row can overwrite each other.
- Fix approach: Translate unique violations to `ConflictException` (see above), and use an atomic `UPDATE ... RETURNING` or a transaction with a row lock for updates that depend on current values.

**Dependencies declared in the wrong place or not at all:**

- Issue: `hygen` (used by `generate:resource` and `_templates/`) is a runtime dependency. `axios` is imported by `test/mocks/http.mock.ts` but is not declared; it is only available transitively through `@nestjs/axios`, which itself is declared but not imported anywhere in `src/` or `test/`. `@nestjs/mapped-types` is pinned to `"*"`.
- Files: `package.json`, `test/mocks/http.mock.ts`, `_templates/package.json`
- Impact: Installing with a different resolver, or a transitive change, can break the test mock or ship dev tooling in production installs.
- Fix approach: Move `hygen` to `devDependencies`, declare `axios` if the mock keeps using it (or drop `@nestjs/axios` and the mock if unused), and pin `@nestjs/mapped-types` to a real range.

**Two lockfiles in the repository:**

- Issue: Both `package-lock.json` (used by CI `npm ci` and the Dockerfile) and `pnpm-lock.yaml` (with `pnpm-workspace.yaml`) are committed.
- Files: `package-lock.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.circleci/config.yml`, `Dockerfile`
- Impact: Contributors using pnpm and npm can resolve different dependency trees, and the lockfiles drift.
- Fix approach: Keep one package manager. Delete the unused lockfile and its workspace file, and document the choice in `README.md`.

**Environment name mismatch with framework conventions:**

- Issue: `NODE_ENV` accepts `dev | test | production`. The `production` value is what triggers the authentication package's production guard, but the default `dev` is not the Node/NestJS convention `development`, so tooling that sets `NODE_ENV=development` is rejected at startup.
- Files: `src/shared/config/configuration.ts`, `.env.example`
- Impact: Misconfigured environments fail with a validation error, and third-party tooling that expects `development` will not work.
- Fix approach: Accept `development` as an alias, or switch to `development | test | production` and update `README.md` and `.env.example`.

## Known Bugs

**Email addresses are not normalized (duplicate accounts):**

- Symptoms: `Ana@Example.com` and `ana@example.com` can both be registered; sign-in only matches the exact casing used at sign-up.
- Files: `src/users/user.ts` (`userSchema`, `z.email()`), `src/users/users.typeorm.adapter.ts` (`findByEmail`, `findCredentials`), `src/database/typeorm/seeds/users.seeder.ts`
- Trigger: Sign up with the same address in different letter case.
- Workaround: None in code. Normalize with `toLowerCase()` in the Zod schema (`transform`) and add a migration that lowercases existing rows and adds a unique index on `lower(email)`.

**Seeded admin email depends on `ADMIN_NAME`:**

- Symptoms: Changing `ADMIN_NAME` and re-running `seed:run` creates a second admin, because the seeder's idempotency check uses the derived email, not a fixed identity.
- Files: `src/database/typeorm/seeds/users.seeder.ts` (`adminCredentials`), `src/shared/config/configuration.ts` (`ADMIN_NAME` default `admin`)
- Trigger: Change `ADMIN_NAME` on an existing database.
- Workaround: Do not change `ADMIN_NAME` after the first seed, or remove the old admin manually.

**`ADMIN_PASSWORD` length rules disagree:**

- Symptoms: `configuration.ts` only requires `min(1)` for `ADMIN_PASSWORD`, while `README.md` says at least 8 characters. The 8-character rule is only enforced when the seeder runs `createUserSchema.parse`, so the app starts with a weaker value and fails late.
- Files: `src/shared/config/configuration.ts`, `src/database/typeorm/seeds/users.seeder.ts`, `README.md`
- Trigger: Set a short `ADMIN_PASSWORD`, then run the seeder.
- Workaround: Use a password of at least 8 characters. Fix by validating the same length in `configuration.ts`.

**Non-specific error for missing user on role assignment:**

- Symptoms: `PUT /users/:id/roles` for an unknown id returns a 404 with no message, unlike the other handlers.
- Files: `src/users/users.service.ts` (`assignRoles`)
- Trigger: Call the endpoint with a random UUID.
- Workaround: None needed; add the same message used by `findOne`.

## Security Considerations

**No rate limiting on authentication endpoints:**

- Risk: Unlimited password guesses against `POST /auth/sign-in`, unlimited sign-ups, and unlimited refresh attempts. Each sign-in also runs a scrypt hash.
- Files: `src/auth/auth.controller.ts`, `src/app/app.module.ts` (no throttler registered)
- Current mitigation: Generic 401 message and constant-time credential check (`PasswordHasher.verify` with a dummy hash for unknown emails).
- Recommendations: Register `@nestjs/throttler` globally and apply stricter limits with `@Throttle` on `sign-in`, `sign-up` and `refresh`.

**User enumeration through sign-up:**

- Risk: `POST /auth/sign-up` returns `409 Email already registered`, so anyone can test whether an address has an account. Sign-in is generic, but sign-up is not.
- Files: `src/users/users.service.ts` (`create`), `src/auth/auth.service.ts` (`signUp`), `test/e2e/authentication.e2e.spec.ts` (asserts 409)
- Current mitigation: Sign-in does not reveal existence.
- Recommendations: Keep the 409 only if product requirements allow it; otherwise return the same response shape for both cases and require email verification.

**Default scrypt cost in the password hasher:**

- Risk: `@nestjs/authentication`'s `PasswordHasher` defaults to `logN: 17` (about 128 MiB of memory per hash). The app does not override this in `AuthModule` or `configuration.ts`, so concurrent sign-ups or sign-ins can exhaust memory.
- Files: `src/auth/auth.module.ts`, `src/shared/config/configuration.ts`, `node_modules/@nestjs/authentication/dist/services/password-hasher.service.js`
- Current mitigation: Tests override the hasher with a cheaper one (`test/mocks/password-hasher.mock.ts`).
- Recommendations: Benchmark on production hardware, set `logN` explicitly through a provider in `AuthModule`, and combine with rate limiting.

**No HTTP hardening middleware:**

- Risk: No CORS policy, no security headers (for example via `helmet`), no explicit request body size limit, and no trust-proxy setting for the load balancer, so client IPs and rate limits will be wrong behind a proxy.
- Files: `src/main.ts`, `src/app/app.setup.ts`
- Current mitigation: None.
- Recommendations: Add `helmet`, configure CORS from an env variable, set `trust proxy` when deployed behind a load balancer, and cap body size.

**Database connection has no TLS configuration:**

- Risk: `typeormOptions` connects to Postgres without `ssl`, so credentials and data cross the network unencrypted when the database is not on localhost.
- Files: `src/integrations/databases/typeorm/typeorm.options.ts`
- Current mitigation: Local Docker only (`compose.yml`).
- Recommendations: Add an `DB_SSL` setting validated in `configuration.ts`, and pass `ssl` to the TypeORM options when enabled.

**Sign-up always issues a session, with no verification:**

- Risk: Any address can be registered and used immediately, including addresses the user does not own.
- Files: `src/auth/auth.service.ts` (`signUp`), `src/auth/auth.controller.ts`
- Current mitigation: None.
- Recommendations: Add an email verification step before issuing tokens, if the product requires verified identities.

**Production container image is the development image:**

- Risk: `Dockerfile` has only a `base` and a `dev` stage. `dev` installs all devDependencies, runs as `node`, copies the whole working tree, and `compose.override.yml` runs `npm run start:dev` (watch mode). There is no image that runs `dist/main`.
- Files: `Dockerfile`, `compose.yml`, `compose.override.yml`, `package.json` (`start:prod`)
- Current mitigation: `.dockerignore` excludes `.env` and `.env.*`, so secrets are not copied into the image.
- Recommendations: Add a `production` stage that runs `npm ci --omit=dev`, copies only `dist/` and `package-lock.json`, and starts `node dist/main`.

**Telemetry not connected:**

- Risk: Production errors, slow requests and job failures are not recorded anywhere; the Observe integration is not registered.
- Files: `src/app/app.module.ts` (`ObserveModule` not imported)
- Current mitigation: None.
- Recommendations: Run `npx @nestjs/observe link` as described in `AGENTS.md`, then confirm that a deliberate error shows up before deploying.

## Performance Bottlenecks

**Database lookup on every authenticated request:**

- Problem: `JwtAuth.validate` loads the user from the database on each request to confirm the user still exists and to read current roles.
- Files: `src/auth/jwt-auth.provider.ts`, `src/users/users.typeorm.adapter.ts`
- Cause: Authorization needs fresh roles, so the claims are not trusted for roles.
- Improvement path: Keep the lookup (it makes role changes and deletions effective immediately) but cache it briefly per user id, invalidated on `update`/`remove`/`assignRoles`, or add an index review for `users` queries under load.

**Password hashing runs on the request path:**

- Problem: Each sign-up, sign-in and unknown-email check performs a scrypt derivation with the default cost.
- Files: `src/auth/auth.service.ts`, `src/users/users.service.ts`
- Cause: Synchronous-cost hashing on every credential check, with no concurrency limit.
- Improvement path: Tune `logN` (see Security), and limit concurrent hashing with rate limiting.

## Fragile Areas

**Generated code injected through marker comments:**

- Files: `src/app/app.module.ts` (`// hygen:imports`, `// hygen:modules`), `src/app/typeorm-adapters.module.ts` (`// hygen:imports`, `// hygen:entities`, `// hygen:providers`, `// hygen:exports`), `_templates/resource/new/inject-*.ejs.t`
- Why fragile: The `generate:resource` templates insert code after these comments. Removing or moving a marker silently breaks generation, and manual edits near markers can be duplicated or lost.
- Safe modification: Keep each marker on its own line at the end of its array or import block, and run `npm run generate:resource` against a scratch resource before relying on it.
- Test coverage: None; the templates are not tested.

**Test database lifecycle:**

- Files: `test/setup/global-setup.ts`, `test/setup/worker.setup.ts`, `test/database/database.provisioner.ts`, `test/database/database.cleaner.ts`
- Why fragile: Workers receive their database name by pool id and mutate `process.env.DB_NAME`. Setup drops and recreates `<db>_template` and `<db>_<n>` databases with `WITH (FORCE)`. A crashed run leaves databases behind, and the only guard is that the name ends in `_test`.
- Safe modification: Keep the `_test` assertion, and run only with a dedicated test server. Clean up with `DROP DATABASE` if a run is interrupted.
- Test coverage: The harness itself is covered only by `test/integration/integration-setup.integration.spec.ts` and `test/e2e/e2e-setup.e2e.spec.ts`.

**Refresh token lifecycle depends on the in-memory store:**

- Files: `src/auth/auth.module.ts`, `src/auth/auth.service.ts` (`refresh`, `signOut`)
- Why fragile: Until the storage is replaced, token rotation and revocation only work within one process and reset on restart. Tests pass because they run in a single process.
- Safe modification: Replace the storage before changing token TTLs (`refreshToken: { ttl: '30d', absoluteTtl: '90d' }`).
- Test coverage: Rotation and sign-out are tested in `test/e2e/authentication.e2e.spec.ts` but not across restarts or instances.

**Authorization policies are checked by convention:**

- Files: `src/users/users.policy.ts`, `src/users/users.controller.ts`, `src/shared/authorization/param.ts`
- Why fragile: `@Can(UsersPolicy, 'remove')` passes no resource id, so the `remove` policy method must stay admin-only. Adding an owner-based rule to `remove` without passing `param('id')` would silently allow every user.
- Safe modification: Always pass `param('id')` for resource-scoped actions and cover new actions in `test/e2e/users-authorization.e2e.spec.ts`.
- Test coverage: Covered for the existing actions only.

## Scaling Limits

**Single-instance state:**

- Current capacity: One process. Refresh tokens and the authentication storage are in memory.
- Limit: Horizontal scaling and any rolling restart log users out.
- Scaling path: Database-backed refresh token store (see Tech Debt), then externalize rate limits and any cache.

**Database pool:**

- Current capacity: TypeORM defaults; no pool size set in `typeorm.options.ts`.
- Limit: Each request can hold a connection for the user lookup on every authenticated call; under load, requests queue on the default pool.
- Scaling path: Set `extra.max` for the `pg` pool through configuration and monitor it.

## Dependencies at Risk

**`nestjs-zod` with an override:**

- Risk: `nestjs-zod` does not declare NestJS 12 support, so `package.json` forces its peer dependencies through `overrides`.
- Impact: A future `nestjs-zod` release can change validation behavior, and the override can mask peer conflicts. `createZodValidationPipe` is used globally (`src/app/app.module.ts`), so the impact is wide.
- Migration plan: Remove the override when a compatible release is published (already noted in `README.md`), or move request validation to Zod directly with `StandardSchemaValidationPipe`.

**`hygen`:**

- Risk: Unmaintained code generator in the runtime dependency tree (see Tech Debt).
- Impact: Resource scaffolding depends on it through `_templates/resource/new/`.
- Migration plan: Move to `devDependencies`, or replace the templates with a `nest g` schematic.

## Missing Critical Features

**Production deployment path:**

- Problem: No production image, no migration step in deployment, no documented runbook, and no graceful shutdown (`src/main.ts` does not call `app.enableShutdownHooks()`).
- Blocks: Deploying without dropping in-flight requests, and running migrations safely on release.

**Health checks are only a database ping:**

- Problem: `GET /health` checks the database only (`src/health/health.service.ts`). There is no separate liveness or readiness endpoint, and no check for the authentication storage.
- Blocks: Load balancers cannot tell a stuck process from a database outage.

**Logging:**

- Problem: No structured logger is configured; the app relies on NestJS's default logger and has no request IDs.
- Blocks: Correlating a failing request with its logs and traces.

## Test Coverage Gaps

**Unit layer is almost empty:**

- What's not tested: The only unit test is `src/shared/config/configuration.unit.spec.ts`. `AuthService`, `JwtAuth`, `UsersService`, `BaseTypeorm`, `HealthService` and the mappers have no isolated unit tests.
- Files: `src/auth/auth.service.ts`, `src/auth/jwt-auth.provider.ts`, `src/users/users.service.ts`, `src/integrations/databases/typeorm/base.typeorm.ts`, `src/health/health.service.ts`
- Risk: Coverage (enforced at 90% in `vitest.config.ts`) depends on the slower integration and e2e layers, so logic regressions show up late.
- Priority: Medium

**Race and conflict paths are untested:**

- What's not tested: Duplicate email on `PATCH /users/:id`, concurrent sign-up with the same email, and email case variants.
- Files: `src/users/users.service.ts`, `test/e2e/users-authorization.e2e.spec.ts`, `test/e2e/authentication.e2e.spec.ts`
- Risk: The 500 responses described above go unnoticed.
- Priority: High

**Persistence across restarts is untested:**

- What's not tested: Refresh token behavior after a restart or with two app instances.
- Files: `src/auth/auth.module.ts`
- Risk: The production blocker in Tech Debt stays hidden until deployment.
- Priority: High

**Pre-commit depends on the full test suite:**

- What's not tested: The hook is not a gap in coverage, but `.husky/pre-commit` runs `npm run test:all`, which needs a running Postgres and creates databases. Commits fail on machines without Docker, which encourages `--no-verify`.
- Files: `.husky/pre-commit`
- Risk: Developers bypass hooks, so lint and format failures reach CI.
- Priority: Low

---

_Concerns audit: 2026-12-17_
