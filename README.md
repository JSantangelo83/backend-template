# backend-template

[![CircleCI](https://dl.circleci.com/status-badge/img/gh/JSantangelo83/backend-template/tree/main.svg?style=shield)](https://dl.circleci.com/status-badge/redirect/gh/JSantangelo83/backend-template/tree/main)
[![Coverage Status](https://coveralls.io/repos/github/JSantangelo83/backend-template/badge.svg?branch=main)](https://coveralls.io/github/JSantangelo83/backend-template?branch=main)

A NestJS backend template with authentication, role-based authorization, PostgreSQL, migrations, seeding, OpenAPI docs and a parallel, isolated test setup (unit, integration and e2e).

## Contents

- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [API](#api)
- [Authentication and authorization](#authentication-and-authorization)
- [Architecture](#architecture)
- [Database](#database)
- [Testing](#testing)
- [Code quality](#code-quality)
- [Using this as a template](#using-this-as-a-template)
- [Known caveats](#known-caveats)

## Tech stack

| Area            | Choice                                                                |
| --------------- | --------------------------------------------------------------------- |
| Framework       | NestJS 12 (ESM), TypeScript                                           |
| Database        | PostgreSQL 17, TypeORM                                                |
| Validation      | Zod (request DTOs through `nestjs-zod`, environment variables)        |
| Authentication  | `@nestjs/authentication`: JWT access tokens + rotating refresh tokens |
| Authorization   | `@nestjs/authorization`: policy classes with `@Can()`                 |
| Docs            | Swagger / OpenAPI (`@nestjs/swagger`)                                 |
| Health checks   | `@nestjs/terminus`                                                    |
| Seeding         | `typeorm-extension`                                                   |
| Tests           | Vitest, Supertest                                                     |
| Lint and format | oxlint, Prettier, husky + lint-staged                                 |

## Getting started

### Requirements

- Node.js 22.12 or newer (required by NestJS 12)
- Docker (for PostgreSQL)

### Setup

```bash
npm install

cp .env.example .env          # local development values
# create .env.test with the values that differ for tests (see Configuration)

docker compose up -d          # starts PostgreSQL using the values in .env

npm run migration:run         # creates the tables
npm run seed:run              # creates the admin user

npm run start:dev
```

The API is served at `http://localhost:3000/api` and the docs at `http://localhost:3000/docs`.

## Configuration

All configuration comes from environment variables, validated with Zod when the app starts. A missing or invalid value stops the app with an error that lists what is wrong.

| Variable          | Default                 | Description                                                                           |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------------- |
| `NODE_ENV`        | `dev`                   | `dev`, `test` or `production`                                                         |
| `APP_NAME`        | `backend-template`     | Slug used as token issuer/audience, auth realm and docs title                         |
| `PORT`            | `3000`                  | HTTP port                                                                             |
| `API_PREFIX`      | `api`                   | Prefix for every route, without slashes                                               |
| `DB_HOST`         | required                | PostgreSQL host                                                                       |
| `DB_PORT`         | `5432`                  | PostgreSQL port                                                                       |
| `DB_USER`         | required                | PostgreSQL user                                                                       |
| `DB_PASSWORD`     | required (may be empty) | PostgreSQL password                                                                   |
| `DB_NAME`         | required                | Database name. Convention: `<app>_<environment>`                                      |
| `JWT_SECRET`      | required                | Secret used to sign access tokens, at least 32 characters (`openssl rand -base64 48`) |
| `SWAGGER_ENABLED` | `false`                 | Expose the docs page (`true`/`false`)                                                 |
| `SWAGGER_PATH`    | `docs`                  | Path of the docs page, without slashes                                                |
| `ADMIN_NAME`      | `admin`                 | Name of the seeded admin. Its email is derived: `<name>@example.com`                  |
| `ADMIN_PASSWORD`  | required                | Password of the seeded admin (at least 8 characters)                                  |

### Environment files

- **`.env`**: your local development values. Not committed.
- **`.env.test`**: loaded on top of `.env` when running tests, so it only needs what differs (typically `DB_NAME=<app>_test`). Not committed.
- **`.env.example`**: committed documentation of every variable.

In production, set real environment variables on the server instead of using a file. They always take precedence over values from a `.env` file.

## Scripts

| Script                                     | What it does                                             |
| ------------------------------------------ | -------------------------------------------------------- |
| `npm run start:dev`                        | Start in watch mode                                      |
| `npm run start:prod`                       | Start the compiled app (`dist/main`)                     |
| `npm run build`                            | Compile to `dist/`                                       |
| `npm test`                                 | Unit tests (no database)                                 |
| `npm run test:integration`                 | Integration tests (database, no HTTP)                    |
| `npm run test:e2e`                         | End-to-end tests (database + HTTP)                       |
| `npm run test:all`                         | All three layers in one run                              |
| `npm run test:all:cov`                     | All layers with a combined coverage report               |
| `npm run migration:generate --name=<Name>` | Generate a migration from the entities                   |
| `npm run migration:run`                    | Apply pending migrations                                 |
| `npm run migration:revert`                 | Revert the last applied migration                        |
| `npm run seed:run`                         | Run the seeders                                          |
| `npm run lint` / `lint:fix`                | Lint (and auto-fix, including unused imports)            |
| `npm run format` / `format:check`          | Format (or only check formatting)                        |
| `npm run typecheck`                        | Type-check without emitting                              |
| `npm run check`                            | Lint + format check + type check, without changing files |

## API

All routes are prefixed with `API_PREFIX` (`/api` by default). Interactive docs are at `/docs` when `SWAGGER_ENABLED=true`. Use **Authorize** with an access token to call protected routes from the docs page.

### Auth (public)

| Method | Route            | Description                             | Status        |
| ------ | ---------------- | --------------------------------------- | ------------- |
| `POST` | `/auth/sign-up`  | Create an account and receive tokens    | 201, 400, 409 |
| `POST` | `/auth/sign-in`  | Exchange email and password for tokens  | 200, 401      |
| `POST` | `/auth/refresh`  | Exchange a refresh token for a new pair | 200, 401      |
| `POST` | `/auth/sign-out` | Revoke a refresh token                  | 204           |

Tokens are returned as `{ accessToken, refreshToken, expiresIn }`. Access tokens last 15 minutes. Refresh tokens are single-use: each refresh returns a new one, and reusing an old one is rejected.

### Users (authenticated)

| Method   | Route              | Description                   |
| -------- | ------------------ | ----------------------------- |
| `POST`   | `/users`           | Create a user                 |
| `GET`    | `/users`           | List users                    |
| `GET`    | `/users/:id`       | Get a user                    |
| `PATCH`  | `/users/:id`       | Update a user's name or email |
| `DELETE` | `/users/:id`       | Delete a user                 |
| `PUT`    | `/users/:id/roles` | Replace a user's roles        |

Responses never include the password or its hash.

### Health (public)

| Method | Route     | Description                                         |
| ------ | --------- | --------------------------------------------------- |
| `GET`  | `/health` | 200 when the app and database are up, 503 otherwise |

## Authentication and authorization

### Authentication

Every route requires a valid `Authorization: Bearer <accessToken>` header unless it is marked `@Public()` (auth and health routes are). Requests without a valid token get **401**.

Passwords are hashed by the authentication package's `PasswordHasher`. Sign-in always runs the password check, even for unknown emails, and returns the same error for both cases, so responses don't reveal which emails are registered.

### Authorization

Users have a list of roles: `user` (given to every new account) and `admin`. Clients can't set roles at sign-up or through updates; only admins can, through `PUT /users/:id/roles`.

Rules live in policy classes (`users/users.policy.ts`) and are declared on each route with `@Can()`. A route without `@Can()`, `@Can.Anyone()` or `@Public()` is denied by default. A signed-in user without permission gets **403**.

| Action            | user     | admin |
| ----------------- | -------- | ----- |
| List users        | ✗        | ✓     |
| View an account   | own only | ✓     |
| Update an account | own only | ✓     |
| Create a user     | ✗        | ✓     |
| Delete a user     | ✗        | ✓     |
| Assign roles      | ✗        | ✓     |

## Architecture

### Folder structure

```
src/
├── main.ts                         bootstrap
├── app/
│   ├── app.module.ts               root module
│   ├── app.setup.ts                app configuration shared with tests (prefix, ...)
│   ├── swagger.setup.ts            docs page
│   └── typeorm-adapters.module.ts  binds repository contracts to TypeORM adapters
├── auth/                           sign-up, sign-in, refresh, sign-out, token provider
├── users/
│   ├── user.ts                     Zod schemas + inferred types (User, CreateUserInput, ...)
│   ├── dtos/                       HTTP request DTOs (one per file)
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── users.policy.ts             authorization rules
│   ├── users.repository.ts         repository contract (abstract class)
│   ├── user.typeorm.entity.ts      table definition
│   ├── user.typeorm.mapper.ts      entity → domain
│   └── users.typeorm.adapter.ts    TypeORM implementation of the contract
├── health/
├── integrations/                   generic infrastructure, unaware of the app's domain
│   └── databases/typeorm/          connection, options, base adapter
├── database/typeorm/
│   ├── migrations/
│   └── seeds/
├── cli/typeorm/data-source.ts      data source for the TypeORM CLI
└── shared/
    ├── config/                     configuration, validation, AppConfigService
    ├── authorization/              helpers for policies
    └── base.repository.ts          base repository contract
```

### Request flow

```
controller → service → repository (contract) → adapter (TypeORM) → database
                              ▲
                              └── bound in TypeormAdaptersModule
```

- **Controllers** only map HTTP to service calls. They hold no logic.
- **Services** hold the business rules. They depend on repository contracts, never on TypeORM.
- **Repository contracts** are abstract classes, so they work as injection tokens without decorators.
- **Adapters** implement the contracts with TypeORM and convert database entities into domain types through a **mapper**. Mappers list the returned fields explicitly, so new columns (like the password hash) never reach the domain or the API by accident.
- **`TypeormAdaptersModule`** is the only place that says which adapter implements which contract. Switching ORMs means providing a different adapters module.

### Validation

`user.ts` defines the Zod schemas, and the TypeScript types are inferred from them, so each shape is defined once. Request DTOs wrap those schemas with `createZodDto` and are validated by a global pipe at the HTTP boundary. Services trust their input. The pipe runs in strict mode: a body, param or query that isn't typed with a Zod DTO fails, so validation can't be forgotten.

### Naming conventions

- Files: `<name>.<role>.ts` (`users.service.ts`, `user.typeorm.mapper.ts`).
- Plural for things that handle the collection (`UsersService`, `UsersRepository`), singular for one item (`User`, `UserEntity`, `CreateUserDto`).
- Constructor parameters are named after their type in camelCase (`usersService: UsersService`).

## Database

### Migrations

The schema is managed only through migrations (`synchronize` is off). After changing an entity:

```bash
npm run migration:generate --name=AddSomething
npm run migration:run
```

Review the generated SQL in `src/database/typeorm/migrations/` before running it.

### Seeds

Seeders live in `src/database/typeorm/seeds/` and are named `*.seeder.ts`. The users seeder creates the admin from `ADMIN_NAME` and `ADMIN_PASSWORD`, and skips it if it already exists, so it can run any number of times. Seeders receive their dependencies through the constructor, so tests can pass cheaper ones.

## Testing

### Layers

| Layer       | Files                                             | Database | HTTP |
| ----------- | ------------------------------------------------- | -------- | ---- |
| Unit        | `src/**/*.unit.spec.ts`                           | ✗        | ✗    |
| Integration | `src/**/*.integration.spec.ts` (next to the code) | ✓        | ✗    |
| E2E         | `test/e2e/**/*.e2e.spec.ts`                       | ✓        | ✓    |

Each layer has its own config (`vitest.config.unit.ts`, `vitest.config.integration.ts`, `vitest.config.e2e.ts`), and `vitest.config.ts` combines them for `test:all` and combined coverage.

### Isolation and parallelism

Integration and e2e tests run in parallel, each worker on its own database:

1. **Once per run** (`test/setup/global-setup.ts`): a template database is created, migrated with the real migrations and seeded, then cloned once per worker (`CREATE DATABASE ... TEMPLATE`). Database names include the suite name, so integration and e2e runs never collide.
2. **Per worker** (`test/setup/worker.setup.ts`): the worker points `DB_NAME` to its own database, chosen with `VITEST_POOL_ID`.
3. **Before each test**: every table except `migrations` is truncated and the seeders run again, so each test starts with only the seed data, in any order.

Tests use `PasswordHasherMock`, a cheaper configuration of the real hasher, so hashing doesn't dominate test time.

### Writing tests

```ts
import { e2eTestSetup } from './e2e.setup.js';

describe('Something (e2e)', () => {
  const t = e2eTestSetup();

  it('does something', async () => {
    await t.request().get('/health').expect(200); // the API prefix is applied
  });
});
```

`integrationTestSetup()` (in `test/integration/integration.setup.ts`) works the same way without HTTP. Both boot `AppModule` by default (or the `modules` you pass), reset the database before each test, accept `beforeAll`/`beforeEach`/`afterEach`/`afterAll` hooks, and expose `get()` to resolve providers.

Spec responsibilities follow one rule: **401 cases belong to `authentication.e2e.spec.ts`; 403/200 cases for signed-in users belong to each resource's authorization spec.** The setup itself is checked by `e2e-setup.e2e.spec.ts` and `integration-setup.integration.spec.ts`.

## Code quality

- `npm run lint:fix && npm run format` cleans the whole project.
- `npm run check` verifies lint, formatting and types without changing files.
- A pre-commit hook (husky + lint-staged) lint-fixes, removes unused imports and formats the staged files. If something can't be fixed automatically, the commit is stopped.

## Using this as a template

1. Set `APP_NAME` in `.env`, `.env.test` and `.env.example`.
2. Change `"name"` in `package.json`.
3. Update the `DB_NAME` values (and `DB_USER`/`DB_PASSWORD` if they use the old name).
4. Check for leftovers:
   ```bash
   grep -ri "backend-template" --exclude-dir=node_modules --exclude-dir=dist .
   ```

## Known caveats

- **`nestjs-zod` and NestJS 12**: `nestjs-zod` doesn't declare NestJS 12 support yet, so `package.json` has an `overrides` entry that lets it install. Remove it once a compatible release exists.
- **Refresh tokens are stored in memory.** They are lost on restart, and the authentication package refuses to start this way when `NODE_ENV=production`. A database-backed refresh token store is required before deploying.
- **The app itself isn't containerized yet.** `docker-compose.yml` only runs PostgreSQL.
- **No CI pipeline yet.** `npm run check` and `npm run test:all` are the commands it should run.
