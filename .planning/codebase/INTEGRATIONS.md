---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

# External Integrations

**Analysis Date:** 2026-12-17

## APIs & External Services

**Third-party APIs:**

- None detected. No outbound SDK clients for payment, email, messaging, AI, or cloud services are present in `src/`. `@nestjs/axios` is declared in `package.json` but not used in application code; `axios` is only referenced by the test helper `test/mocks/http.mock.ts`.

**Observability SaaS:**

- NestJS Observe is documented in `AGENTS.md` as the intended production telemetry sink. It is not installed or registered: no `@nestjs/observe` dependency and no `ObserveModule` in `src/app/app.module.ts`. `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` are not referenced anywhere in the code.

## Data Storage

**Databases:**

- PostgreSQL 17 (Compose image `postgres:17` in `compose.yml`; CI service `postgres:17` in `.circleci/config.yml`)
  - Connection: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (validated in `src/shared/config/configuration.ts`)
  - Connection options built in `src/integrations/databases/typeorm/typeorm.options.ts` (`type: 'postgres'`, `synchronize: false`)
  - Module: `src/integrations/databases/typeorm/typeorm.module.ts` (`TypeOrmModule.forRootAsync`, `autoLoadEntities: true`)
  - Client: TypeORM 1.x over `pg`
  - Entities discovered by glob in the CLI: `src/**/*.typeorm.entity.ts` (`src/cli/typeorm/data-source.ts`). Current entity: `src/users/user.typeorm.entity.ts` (table `users`, unique `email`, `password_hash` column, `roles` text array).
  - Migrations: `src/database/typeorm/migrations/` (run via `npm run migration:run`). Schema changes are migration-only because `synchronize` is off.
  - Repository pattern: `src/shared/base.repository.ts` (interface), `src/integrations/databases/typeorm/base.typeorm.ts` (`BaseTypeorm` implementation), `src/users/users.typeorm.adapter.ts` (adapter bound to the `UsersRepository` token in `src/app/typeorm-adapters.module.ts`).
  - Health probe: `src/health/health.service.ts` uses `TypeOrmHealthIndicator.pingCheck('database')`.

**File Storage:**

- Local filesystem only. No upload or object-storage integration detected.

**Caching:**

- None. No Redis, memcached or in-process cache module detected.

## Authentication & Identity

**Auth Provider:**

- Custom, built on `@nestjs/authentication` and `@nestjs/authorization` (no external identity provider).
  - Password sign-in: `src/auth/auth.service.ts` (`signIn`, `signUp`) verifies with `PasswordHasher` from `@nestjs/authentication`. The hasher is replaced by `test/mocks/password-hasher.mock.ts` in tests.
  - Access tokens: JWT signed with `JWT_SECRET`, issuer and audience set to `APP_NAME`, TTL `15m` (`src/auth/auth.module.ts`).
  - Refresh tokens: TTL `30d`, absolute TTL `90d` (`src/auth/auth.module.ts`). Rotating; `refresh` and `signOut` (revoke) in `src/auth/auth.service.ts`.
  - Bearer provider: `JwtAuth` in `src/auth/jwt-auth.provider.ts` (extends `JwtBearerProvider`, resolves `sub` to a user via `UsersRepository`).
  - Public routes: `@Public()` from `@nestjs/authentication` (e.g. `src/health/health.controller.ts`, auth endpoints).
  - Authorization: policy classes with `@Can()`, e.g. `src/users/users.policy.ts`; roles stored on the user (`src/users/user.typeorm.entity.ts`, migration `1797298139677-AddUserRoles.ts`).
  - Token type augmentation: `src/auth/auth-types.ts` declares `AuthenticationTypes.user`.
  - Refresh-token storage: in memory (per `README.md` Known caveats). Not persisted across restarts; the package refuses to start this way when `NODE_ENV=production`.
  - Implementation details: see the `nestjs-auth` skill listed in the environment for the project's auth patterns.

## Monitoring & Observability

**Error Tracking:**

- None detected in code. NestJS Observe is planned (see above) but not wired.

**Logs:**

- NestJS default `Logger` output to stdout. No structured logging library (e.g. pino, winston) is configured.

**Health checks:**

- `GET /health` (unprefixed; excluded from `API_PREFIX` by `src/app/app.setup.ts`), served by `src/health/health.controller.ts`, public, runs the database ping above via `@nestjs/terminus`.

**API documentation:**

- Swagger / OpenAPI via `@nestjs/swagger`, mounted at `SWAGGER_PATH` (default `docs`) only when `SWAGGER_ENABLED=true` (`src/app/swagger.setup.ts`). Bearer auth scheme added via `addBearerAuth()`.

## CI/CD & Deployment

**Hosting:**

- Not detected. No platform config (Kubernetes manifests, Terraform, Fly/Render/Heroku/Vercel files, or cloud CLI config) is present. `Dockerfile` defines only `base` and `dev` stages; there is no production image stage.

**CI Pipeline:**

- CircleCI, config in `.circleci/config.yml` (version 2.1):
  - `check` job: `npm ci`, then `npm run check` (lint, format check, typecheck) on `cimg/node:22.12`.
  - `test` job: `cimg/node:22.12` plus `postgres:17` service (user/password/db `test`); waits with `dockerize -wait tcp://localhost:5432`; runs `npm run test:all:cov`; stores `coverage` as artifacts; uploads `coverage/lcov.info` to Coveralls (`coveralls/coveralls@2.2.5` orb).
  - Workflow `ci` runs both jobs.
- Coverage reporting: Coveralls (`.circleci/config.yml`).
- Local git hooks: `.husky/pre-commit` runs `npm run test:all`, then `npx lint-staged`.

## Environment Configuration

**Required env vars:**

- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - database connection (`DB_PORT` defaults to `5432`)
- `ADMIN_PASSWORD` - password for the seeded admin user (`src/database/typeorm/seeds/users.seeder.ts`)
- `JWT_SECRET` - at least 32 characters

**Optional env vars:**

- `PORT` (default `3000`), `APP_NAME` (default `backend-template`), `API_PREFIX` (default `api`), `NODE_ENV` (default `dev`), `ADMIN_NAME` (default `admin`), `SWAGGER_ENABLED` (default `false`), `SWAGGER_PATH` (default `docs`)

**Compose-only variables:** `DB_USER`, `DB_PASSWORD`, `DB_NAME` (required by `compose.yml` via `${VAR:?...}`), `PORT`, `DB_PORT` (optional host-port mappings in `compose.override.yml`).

**Secrets location:**

- Local: `.env` (gitignored; present in the working tree) and `.env.test` (test database name must end with `_test`). Variable names are documented in `.env.example`.
- CI: CircleCI environment hardcodes test database credentials in `.circleci/config.yml` (`test`/`test`), which are not production secrets.
- No secret manager integration detected (no Vault, AWS Secrets Manager, Doppler, or similar).

## Webhooks & Callbacks

**Incoming:**

- None. No webhook controllers or signature verification detected.

**Outgoing:**

- None. No outbound HTTP calls from application code.

## Public API surface (for consumers)

- `POST` auth endpoints in `src/auth/auth.controller.ts` (sign-up, sign-in, refresh, sign-out), public
- Users endpoints in `src/users/users.controller.ts`, authenticated and policy-checked
- `GET /health` in `src/health/health.controller.ts`, public

Routes are prefixed with `API_PREFIX` (default `api`), except `/health`.

---

_Integration audit: 2026-12-17_
