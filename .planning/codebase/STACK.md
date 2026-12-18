---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

# Technology Stack

**Analysis Date:** 2026-12-17

## Languages

**Primary:**

- TypeScript 6.0.x (`typescript` in `package.json`, resolved 6.0.3) - all application code in `src/`, tests in `test/` and `src/**/*.spec.ts`, migrations in `src/database/typeorm/migrations/`, seeds in `src/database/typeorm/seeds/`, Hygen templates in `_templates/resource/new/*.ejs.t`

**Secondary:**

- JavaScript (ESM) - `.husky/pre-commit`, `_templates/resource/new/index.js`, `dist/` build output
- YAML - `compose.yml`, `compose.override.yml`, `.circleci/config.yml`, `pnpm-workspace.yaml`
- Dockerfile - `Dockerfile`

## Runtime

**Environment:**

- Node.js 22.12 or newer (required by NestJS 12, per `README.md` Requirements). Docker image: `node:22-slim` (`Dockerfile`). CI image: `cimg/node:22.12` (`.circleci/config.yml`).
- The project is ESM: `"type": "module"` in `package.json`. `tsconfig.json` uses `"module": "nodenext"` and `"moduleResolution": "nodenext"`. Relative imports carry `.js` extensions (e.g. `src/main.ts` imports `./app/app.module.js`).
- Top-level `await` is used in `src/main.ts`.

**Package Manager:**

- npm (primary; used by CI and Docker via `npm ci`, and by the `scripts` in `package.json`)
- Lockfiles: `package-lock.json` (lockfileVersion 3, present) and `pnpm-lock.yaml` (present, with `pnpm-workspace.yaml`). Both are committed. CI and Docker only use `package-lock.json`.
- `overrides` in `package.json` pins `nestjs-zod` to use the project's `@nestjs/common` and `@nestjs/swagger` (see Known caveats in `README.md`).

## Frameworks

**Core:**

- NestJS 12 - application framework. Packages: `@nestjs/core` 12.x (resolved 12.6.3), `@nestjs/common` ^12.0.1, `@nestjs/platform-express` ^12.0.1 (HTTP adapter, Express underneath). Entry: `src/main.ts`, root module: `src/app/app.module.ts`.
- `@nestjs/authentication` ^1.0.0 - JWT access tokens and rotating refresh tokens. Configured in `src/auth/auth.module.ts`, provider in `src/auth/jwt-auth.provider.ts`.
- `@nestjs/authorization` ^1.0.0 - policy classes with `@Can()`. Registered via `AuthorizationModule.forRoot()` in `src/auth/auth.module.ts`; policies in `src/users/users.policy.ts`.
- `@nestjs/typeorm` ^12.0.3 - TypeORM integration. Module: `src/integrations/databases/typeorm/typeorm.module.ts`.
- `@nestjs/config` ^12.1.1 - configuration loading. Module: `src/shared/config/config.module.ts`.
- `@nestjs/swagger` ^12.1.3 - OpenAPI docs. Setup: `src/app/swagger.setup.ts`.
- `@nestjs/terminus` ^12.2.1 - health checks. Module: `src/health/health.module.ts`.
- `@nestjs/axios` ^12.0.2 - HTTP client wrapper (declared dependency; no direct usage found in `src/`).
- `nestjs-zod` ^5.6.0 - Zod-based request validation pipe (`createZodValidationPipe` in `src/app/app.module.ts`) and OpenAPI cleanup (`cleanupOpenApiDoc` in `src/app/swagger.setup.ts`).
- `rxjs` ^7.8.1 - reactive primitives used by NestJS.
- `reflect-metadata` ^0.2.2 - decorator metadata.

**ORM / Database client:**

- `typeorm` ^1.1.4 - ORM. Options: `src/integrations/databases/typeorm/typeorm.options.ts` (`type: 'postgres'`, `synchronize: false`).
- `pg` ^8.23.1 - PostgreSQL driver. `@types/pg` ^8.23.1 is also a runtime dependency.
- `typeorm-extension` ^4.8.0 - database seeding (`seed:run` script). Seeders in `src/database/typeorm/seeds/`.

**Validation:**

- `zod` ^4.6.7 - schemas for DTOs (`src/users/dtos/*.ts`, `src/auth/dtos/*.ts`) and environment variables (`src/shared/config/configuration.ts`, using `z.stringbool()` and `z.prettifyError`).

**Testing:**

- Vitest ^4.1.2 (resolved 4.1.12) - test runner, configured in `vitest.config.ts` with three projects: `unit`, `integration`, `e2e`.
- `@vitest/coverage-v8` ^4.1.12 - coverage provider (v8). Thresholds 90% for lines, statements, functions and branches.
- `@nestjs/testing` ^12.0.1 - `Test.createTestingModule` for integration and e2e tests.
- `supertest` ^7.0.0 and `@types/supertest` ^7.0.0 - HTTP assertions in `test/e2e/`.
- `unplugin-swc` ^2.0.0 with `@swc/core` ^1.16.31 - SWC transform so decorator metadata works under Vitest (`vitest.config.ts`).
- `vite` ^8.0.0 - used by Vitest; `resolve.tsconfigPaths` is enabled in `vitest.config.ts`.

**Build/Dev:**

- `@nestjs/cli` ^12.0.0 - `nest build`, `nest start`, `nest start --watch`, `nest start --debug`. Config: `nest-cli.json` (`sourceRoot: src`, `deleteOutDir: true`).
- `@nestjs/schematics` ^12.0.0 - Nest CLI schematics.
- `tsconfig.build.json` - production build config (rootDir `./src`, excludes `test`, `dist`, `*spec.ts`).
- `hygen` ^6.2.11 - code generator. Script `generate:resource` runs `hygen resource new`; templates in `_templates/`.
- `@nestjs/mau` ^0.2.6 (devDependency) - declared in `package.json`; no direct usage found in the project source.
- `oxlint` ^1.58.0 and `oxlint-tsgolint` ^7.0.2001 - linter, configured in `.oxlintrc.json` (type-aware with `--type-aware`).
- `prettier` ^3.4.2 - formatter, configured in `.prettierrc`.
- `husky` ^9.1.7 - git hooks (`prepare` script; `.husky/pre-commit` runs `npm run test:all` then `npx lint-staged`).
- `lint-staged` ^17.7.0 - pre-commit: `oxlint --fix --fix-suggestions` and `prettier --write` on `*.ts`; `prettier --write` on `*.{js,json,md}`.
- `typescript` ^6.0.2 - `npm run typecheck` runs `tsc --noEmit`.
- `source-map-support` ^0.5.21 - declared devDependency.

## Key Dependencies

**Critical:**

- `@nestjs/core` / `@nestjs/common` / `@nestjs/platform-express` 12.x - application runtime. Upgrading requires checking `nestjs-zod` compatibility (see overrides).
- `@nestjs/authentication` ^1.0.0 - provides `PasswordHasher` (default implementation used by `src/auth/auth.service.ts`, `src/users/users.service.ts`, `src/database/typeorm/seeds/seeder.dependencies.ts`), `TokenService`, `JwtBearerProvider`, and the `@Public()` decorator used in `src/health/health.controller.ts`.
- `typeorm` ^1.1.4 and `pg` ^8.23.1 - all persistence. Entity: `src/users/user.typeorm.entity.ts`. Migrations: `src/database/typeorm/migrations/1797290168054-Createusers.ts`, `src/database/typeorm/migrations/1797298139677-AddUserRoles.ts`.
- `zod` ^4.6.7 with `nestjs-zod` ^5.6.0 - request validation and env validation. `nestjs-zod` has no declared NestJS 12 support yet; the `overrides` block in `package.json` works around this.

**Infrastructure:**

- `@nestjs/config` - loads `configuration` from `src/shared/config/configuration.ts` and exposes it through `AppConfigService` (`src/shared/config/config.service.ts`).
- `@nestjs/terminus` - `TypeOrmHealthIndicator.pingCheck('database')` in `src/health/health.service.ts`.
- `@nestjs/swagger` - Swagger UI and OpenAPI document, mounted only when `SWAGGER_ENABLED=true`.
- `typeorm-extension` - seeder runner used by `seed:run`.

## Configuration

**Environment:**

- All runtime configuration comes from environment variables, validated at startup by a Zod schema in `src/shared/config/configuration.ts`. Missing or invalid variables throw at boot with the list of problems.
- Variables (names and constraints from `src/shared/config/configuration.ts` and `.env.example`):
  - `NODE_ENV` - `dev` | `test` | `production` (default `dev`)
  - `PORT` - default `3000`
  - `APP_NAME` - default `backend-template`; used as JWT issuer and audience and as the auth realm
  - `API_PREFIX` - default `api`; global route prefix (health is excluded)
  - `DB_HOST`, `DB_PORT` (default `5432`), `DB_USER`, `DB_PASSWORD`, `DB_NAME` - PostgreSQL connection
  - `JWT_SECRET` - required, minimum 32 characters
  - `ADMIN_NAME` (default `admin`), `ADMIN_PASSWORD` (required) - seeded admin user
  - `SWAGGER_ENABLED` (`z.stringbool()`, default `false`), `SWAGGER_PATH` (default `docs`)
- Env files: `.env` (present in the working tree; contents not read for this analysis), `.env.example` (template, committed), `.env.test` (present; loaded by `vitest.config.ts` through `loadEnv('test', ...)` and by `test/setup/global-setup.ts`). Tests refuse to run unless `DB_NAME` ends with `_test` (`test/setup/global-setup.ts`).
- `src/cli/typeorm/data-source.ts` calls `process.loadEnvFile('.env')` when `.env` exists, for the migration and seed CLI.
- Docker Compose supplies `DB_HOST=db` and `DB_PORT=5432` to the `api` service (`compose.yml`). `DB_USER`, `DB_PASSWORD`, `DB_NAME` are read from the host environment or `.env` via Compose interpolation.

**Build:**

- `tsconfig.json` (strict, `target: ES2023`, `types: ["vitest/globals", "node"]`, `emitDecoratorMetadata`, `experimentalDecorators`)
- `tsconfig.build.json` (extends `tsconfig.json`, src only)
- `nest-cli.json` (Nest CLI; `deleteOutDir: true`)
- `vitest.config.ts` (Vitest projects, SWC plugin, coverage thresholds)
- `.oxlintrc.json`, `.prettierrc`
- `.gitattributes`, `.gitignore` (ignores `node_modules`, `dist`, `coverage`, `.env`, `.env.*`), `.dockerignore`

**Scripts (from `package.json`):**

- `npm run start:dev` - `nest start --watch`
- `npm run build` - `nest build` (output `dist/`)
- `npm run start:prod` - `node dist/main`
- `npm run check` - lint + format check + typecheck
- `npm run test:unit`, `test:integration`, `test:e2e`, `test:all`, `test:all:cov`
- `npm run migration:generate|run|revert` - TypeORM CLI against `dist/cli/typeorm/data-source.js`
- `npm run seed:run` - `typeorm-extension seed run`

## Platform Requirements

**Development:**

- Node.js 22.12 or newer
- npm (lockfile `package-lock.json`)
- PostgreSQL 17 - provided by `docker compose up` (`compose.yml`, image `postgres:17`) or a local server matching the `DB_*` variables
- Docker and Docker Compose for the containerised dev setup (`Dockerfile` target `dev`, `compose.override.yml` mounts `.` at `/app` and runs `npm run start:dev`; host port `${PORT:-3000}`, DB port `${DB_PORT:-5432}`)
- Git (husky hooks are installed by `npm run prepare`)

**Production:**

- Node.js 22 runtime, started with `node dist/main` after `nest build`. The Dockerfile has no production stage; only the `base` and `dev` stages exist (`Dockerfile`).
- PostgreSQL 17 (or compatible) reachable through `DB_*` variables.
- Refresh tokens are kept in memory by `@nestjs/authentication`. The package refuses this when `NODE_ENV=production` (per `README.md` Known caveats), so a persistent refresh-token store must be added before production deployment.
- Deployment target: not detected in the repository (no Kubernetes, Terraform, or cloud-specific config). `npm run deploy` runs `nest deploy`, which is not configured in `nest-cli.json`.

---

_Stack analysis: 2026-12-17_
