---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

<!-- refreshed: 2026-12-17 -->

# Architecture

**Analysis Date:** 2026-12-17

## System Overview

```text
┌──────────────────────────────────────────────────────────────────┐
│                    HTTP (Express via @nestjs/platform-express)    │
│   global prefix `api` (excludes `health`)  ·  Swagger at `docs`  │
└───────┬───────────────────────────┬──────────────────────────────┘
        │                           │
        ▼                           ▼
┌──────────────────────┐   ┌────────────────────────────┐
│ Auth (sign-up/in,    │   │ Users (CRUD, roles)         │
│ refresh, sign-out)   │   │ `src/users/users.controller.ts`│
│ `src/auth/`          │   └──────────────┬─────────────┘
└──────────┬───────────┘                  │
           │                              ▼
           │                 ┌────────────────────────────┐
           └────────────────▶│ Services (business rules)    │
                             │ `src/users/users.service.ts`│
                             │ `src/auth/auth.service.ts`  │
                             └──────────────┬─────────────┘
                                            │ depends on abstract contract
                                            ▼
                             ┌────────────────────────────┐
                             │ Repository contracts        │
                             │ `src/shared/base.repository.ts`│
                             │ `src/users/users.repository.ts`│
                             └──────────────┬─────────────┘
                                            │ bound in TypeormAdaptersModule
                                            ▼
                             ┌────────────────────────────┐
                             │ TypeORM adapters + mappers  │
                             │ `src/integrations/databases/typeorm/base.typeorm.ts`│
                             │ `src/users/users.typeorm.adapter.ts`│
                             └──────────────┬─────────────┘
                                            ▼
                             ┌────────────────────────────┐
                             │ PostgreSQL                  │
                             │ migrations: `src/database/typeorm/migrations/`│
                             └────────────────────────────┘
```

## Component Responsibilities

| Component            | Responsibility                                                                                                            | File                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Bootstrap            | Creates the Nest app, applies global setup, starts listening on `server.port`                                             | `src/main.ts`                                                                                                         |
| Root module          | Composes feature modules and registers the global validation pipe (`APP_PIPE`)                                            | `src/app/app.module.ts`                                                                                               |
| App setup            | Global route prefix (`server.apiPrefix`, excluding `health`); shared with tests                                           | `src/app/app.setup.ts`                                                                                                |
| Swagger setup        | OpenAPI document and docs page (enabled by config)                                                                        | `src/app/swagger.setup.ts`                                                                                            |
| Adapter binding      | Only place that maps repository contracts to concrete adapters (`UsersRepository` → `UsersTypeormAdapter`); global module | `src/app/typeorm-adapters.module.ts`                                                                                  |
| Config               | Zod-validated env into typed sections (`app`, `server`, `db`, `swagger`, `auth`)                                          | `src/shared/config/configuration.ts`, `src/shared/config/config.service.ts`, `src/shared/config/config.module.ts`     |
| Database connection  | `TypeOrmModule.forRootAsync` with `autoLoadEntities`                                                                      | `src/integrations/databases/typeorm/typeorm.module.ts`, `src/integrations/databases/typeorm/typeorm.options.ts`       |
| Generic TypeORM base | CRUD implementation over any entity + mapper                                                                              | `src/integrations/databases/typeorm/base.typeorm.ts`                                                                  |
| Auth                 | Password sign-up/sign-in, token issue/refresh/revoke via `@nestjs/authentication`; JWT bearer provider                    | `src/auth/auth.module.ts`, `src/auth/auth.controller.ts`, `src/auth/auth.service.ts`, `src/auth/jwt-auth.provider.ts` |
| Users feature        | HTTP surface, business rules, policy, domain types, persistence                                                           | `src/users/` (see below)                                                                                              |
| Health               | Terminus health endpoint, public                                                                                          | `src/health/health.controller.ts`, `src/health/health.service.ts`                                                     |
| Migrations / seeds   | Schema history and initial admin seed, outside Nest modules                                                               | `src/database/typeorm/migrations/`, `src/database/typeorm/seeds/`                                                     |
| TypeORM CLI          | DataSource for `typeorm` / `typeorm-extension` commands                                                                   | `src/cli/typeorm/data-source.ts`                                                                                      |

## Pattern Overview

**Overall:** Layered NestJS modular monolith with ports-and-adapters (repository contracts + TypeORM adapters), feature folders, and policy-based authorization.

**Key Characteristics:**

- ESM throughout (`"type": "module"`, NodeNext resolution); relative imports end in `.js`.
- Feature-first folders: each feature (`users`, `auth`, `health`) owns its controller, service, DTOs, domain types and persistence files.
- Repository contracts are **abstract classes** (`src/shared/base.repository.ts`, `src/users/users.repository.ts`) so they double as DI tokens without decorators.
- Domain types are inferred from Zod schemas in `src/users/user.ts`; HTTP DTOs wrap them with `nestjs-zod`.
- Authorization is declarative: `@Can(Policy, 'action', ...args)` on controller handlers, with policy classes decorated `@Policy()` (`src/users/users.policy.ts`).
- Authentication is global-by-default: the `AuthenticationModule` guard requires a bearer token unless the route is marked `@Public()` (used on `AuthController` and `HealthController`).

## Layers

**HTTP / Controllers:**

- Purpose: Map HTTP to service calls and declare auth/validation metadata.
- Location: `src/users/users.controller.ts`, `src/auth/auth.controller.ts`, `src/health/health.controller.ts`
- Contains: route decorators, `@Can()`, `@Public()`, `@ApiParam()`, `@HttpCode()`.
- Depends on: services, DTOs (`src/users/dtos/`, `src/auth/dtos/`), `src/shared/authorization/param.ts`.
- Used by: Nest router.

**Services (application/business logic):**

- Purpose: Enforce business rules (email uniqueness, default roles, password hashing, not-found handling).
- Location: `src/users/users.service.ts`, `src/auth/auth.service.ts`
- Contains: `@Injectable()` classes.
- Depends on: repository contracts (`UsersRepository`), `PasswordHasher` and `TokenService` from `@nestjs/authentication`, `UsersService` (from auth).
- Used by: controllers, and `AuthService` reuses `UsersService.create`.

**Repository contracts (ports):**

- Purpose: Persistence-agnostic interface for domain entities.
- Location: `src/shared/base.repository.ts` (generic CRUD), `src/users/users.repository.ts` (adds `findByEmail`, `findCredentials`).
- Contains: abstract classes only, no TypeORM imports.
- Depends on: domain types (`src/users/user.ts`).
- Used by: services, `JwtAuth` (`src/auth/jwt-auth.provider.ts`).

**Adapters (persistence):**

- Purpose: Implement contracts with TypeORM and convert entities to domain types.
- Location: `src/integrations/databases/typeorm/base.typeorm.ts` (generic), `src/users/users.typeorm.adapter.ts` (feature-specific)
- Contains: `BaseTypeorm<E, T, CreateData>` wrapping a `Repository<E>` and a `Mapper<E, T>`.
- Depends on: TypeORM `DataSource`, entity classes, mappers.
- Used by: bound in `src/app/typeorm-adapters.module.ts`.

**Mappers:**

- Purpose: Explicit entity → domain conversion so columns such as `passwordHash` never leak into domain/API objects.
- Location: `src/users/user.typeorm.mapper.ts`

**Entities / Schema:**

- Purpose: Table definitions.
- Location: `src/users/user.typeorm.entity.ts`; schema history in `src/database/typeorm/migrations/` (`1797290168054-Createusers.ts`, `1797298139677-AddUserRoles.ts`).
- Note: Entities are registered via `autoLoadEntities` and `TypeOrmModule.forFeature` in `src/app/typeorm-adapters.module.ts`.

**Config:**

- Purpose: Single validated source of configuration.
- Location: `src/shared/config/`
- Contains: `configuration.ts` (Zod-validated load function), `config.module.ts` (global `AppConfigModule`), `config.service.ts` (`AppConfigService` getters).

## Data Flow

### Primary Request Path (authenticated users endpoint, e.g. `GET /api/users/:id`)

1. Global prefix applied in `src/app/app.setup.ts` (`/api`).
2. `AuthenticationModule` guard validates the bearer token through `JwtAuth.validate` (`src/auth/jwt-auth.provider.ts`), which loads the user via `UsersRepository.findOne`.
3. Global `APP_PIPE` (`StrictZodValidationPipe`, `src/app/app.module.ts`) validates `@Param()` against `UserIdParamsDto`.
4. `AuthorizationModule` evaluates `@Can(UsersPolicy, 'view', param('id'))` (`src/users/users.controller.ts`, `src/shared/authorization/param.ts`).
5. `UsersController.findOne` calls `UsersService.findOne` (`src/users/users.service.ts`), which throws `NotFoundException` on null.
6. `UsersRepository.findOne` → `UsersTypeormAdapter` (inherits `BaseTypeorm.findOne`) → `UserTypeormMapper.toDomain` → JSON response.

### Sign-In Flow

1. `POST /api/auth/sign-in` (`src/auth/auth.controller.ts`, `@Public()`), body validated by `SignInDto`.
2. `AuthService.signIn` loads credentials through `UsersRepository.findCredentials` (`src/users/users.typeorm.adapter.ts`).
3. `PasswordHasher.verify` (from `@nestjs/authentication`) checks the hash; failures raise `UnauthorizedException`.
4. `TokenService.issue` returns access and refresh tokens (config in `src/auth/auth.module.ts`: 15m access, 30d/90d refresh).

### Sign-Up Flow

1. `POST /api/auth/sign-up` → `AuthService.signUp` → `UsersService.create` (checks email, hashes password, assigns `DEFAULT_ROLES`) → `TokenService.issue`.

### Bootstrap Flow

1. `src/main.ts` calls `NestFactory.create(AppModule)`.
2. `setupApp` (prefix) and `setupSwagger` (`src/app/swagger.setup.ts`) run on the app instance.
3. `app.listen(configService.server.port)`.

**State Management:**

- Server is stateless per request; identity comes from the JWT. Refresh-token state is owned by `@nestjs/authentication` (`TokenService`), not by app code.
- Persistent state lives only in PostgreSQL.

## Key Abstractions

**Repository contract (`BaseRepository<T, CreateData>`):**

- Purpose: Generic CRUD port for any aggregate.
- Examples: `src/shared/base.repository.ts`, `src/users/users.repository.ts`
- Pattern: Abstract class used as DI token; implemented by a concrete adapter provided in `TypeormAdaptersModule`.

**`BaseTypeorm<E, T, CreateData>`:**

- Purpose: Reusable TypeORM implementation of `BaseRepository`.
- Examples: `src/integrations/databases/typeorm/base.typeorm.ts`
- Pattern: Template base class; feature adapters extend it and add query methods.

**Mapper (`Mapper<E, T>`):**

- Purpose: Entity → domain conversion with explicit field lists.
- Examples: `src/integrations/databases/typeorm/base.typeorm.ts` (interface), `src/users/user.typeorm.mapper.ts`

**Policy (`@Policy()` class with `before` and per-action methods):**

- Purpose: Authorization rules per resource.
- Examples: `src/users/users.policy.ts`
- Pattern: `before` short-circuits for `admin`; per-action methods receive the current user (or null) plus route params.

**Zod schema → type → DTO:**

- Purpose: One definition for validation and typing.
- Examples: `src/users/user.ts` (schemas), `src/users/dtos/create-user.dto.ts`, `src/auth/dtos/sign-in.dto.ts`
- Pattern: `z.infer` for domain types; DTO classes built with `nestjs-zod`.

## Entry Points

**HTTP server:**

- Location: `src/main.ts`
- Triggers: `npm run start`, `start:dev`, `start:prod` (`node dist/main`).
- Responsibilities: Bootstraps Nest, applies prefix and Swagger, listens on `PORT`.

**Root module:**

- Location: `src/app/app.module.ts`
- Triggers: Imported by `src/main.ts` and by tests (`test/e2e/e2e.setup.ts`, `test/integration/integration.setup.ts`).
- Responsibilities: Imports `AppConfigModule`, `UsersModule`, `DatabaseModule`, `TypeormAdaptersModule`, `AuthModule`, `HealthModule`; registers the strict Zod pipe.

**CLI / data source:**

- Location: `src/cli/typeorm/data-source.ts`
- Triggers: `migration:*` and `seed:run` npm scripts (run against `dist/`).

**Health:**

- Location: `src/health/health.controller.ts`
- Triggers: `GET /health` (outside the `/api` prefix, public).

## Architectural Constraints

- **Threading:** Single-threaded Node.js event loop; no worker threads in app code. Vitest runs test workers in parallel with per-worker databases (`test/setup/worker.setup.ts`, `test/database/`).
- **Global state:** Module-level config is read via `configuration()` in `src/shared/config/configuration.ts`; `AppConfigModule` is `@Global()`. `TypeormAdaptersModule` is `@Global()` so `UsersRepository` is injectable everywhere.
- **Circular imports:** `AuthModule` imports `UsersModule`, and `AuthService` depends on `UsersService`; `UsersModule` does not import `AuthModule`. No cycles detected in the module graph.
- **Module boundary:** `UsersModule` exports only `UsersService`. Consumers must not inject `UsersRepository` directly except through the global binding (`JwtAuth` and `AuthService` do so).
- **Infrastructure isolation:** `src/integrations/` must stay domain-agnostic (its README-stated rule); feature code depends on `src/integrations/`, not the reverse.
- **Global validation:** `StrictZodValidationPipe` (`strictSchemaDeclaration: true`) rejects any `@Body`/`@Param`/`@Query` not typed with a Zod DTO.

## Anti-Patterns

### Check-then-insert for uniqueness

**What happens:** `UsersService.create` calls `findByEmail` and then `create` (`src/users/users.service.ts`) without a transaction or a catch for a unique-violation error.
**Why it's wrong:** Two concurrent sign-ups with the same email can both pass the check; the loser then surfaces a raw database error instead of `ConflictException`.
**Do this instead:** Keep the pre-check for a clean message, but also translate the database unique-constraint error (`QueryFailedError` with the Postgres `23505` code) into `ConflictException` in `src/users/users.typeorm.adapter.ts`, and make sure the migration in `src/database/typeorm/migrations/` declares a unique index on `email`.

### Business rules in the policy-free update path

**What happens:** `UsersService.update` and `assignRoles` accept role changes from any caller who passes the `UsersPolicy.update` check, because `update` only compares ids (`src/users/users.policy.ts`); `UsersController.update` also accepts a full `UpdateUserDto`.
**Why it's wrong:** Authorization is enforced per action, but the policy for `update` does not restrict which fields change, so a non-admin could change fields that should be admin-only if such fields are added.
**Do this instead:** Keep role assignment behind `assignRoles` (admin-only, already enforced by `before`), and when adding restricted fields, split the DTO or check them in the policy rather than in the service.

### Stateful `PasswordHasher` instantiation in seeds

**What happens:** `defaultSeederDependencies` creates a fresh `PasswordHasher` (`src/database/typeorm/seeds/seeder.dependencies.ts`), separate from the Nest-provided instance.
**Why it's wrong:** Hashing options configured in the Nest module would not apply to seeded users, so seeded hashes could diverge from application-created hashes.
**Do this instead:** Build seed dependencies from the same configuration used by `AuthModule`, or keep both on the default `PasswordHasher` options.

## Error Handling

**Strategy:** Throw Nest HTTP exceptions from services and let the framework map them to responses.

**Patterns:**

- Services throw `NotFoundException` / `ConflictException` (`src/users/users.service.ts`) and `UnauthorizedException` (`src/auth/auth.service.ts`).
- Invalid input is rejected by the global Zod pipe before reaching services.
- Authorization failures are raised by the `@nestjs/authorization` guard.

## Cross-Cutting Concerns

**Logging:** Nest default logger; no structured logging library configured (see `src/main.ts`).
**Validation:** Zod at the HTTP boundary (`src/app/app.module.ts` pipe, `src/users/user.ts`); environment validated at startup (`src/shared/config/configuration.ts`).
**Authentication:** Global JWT bearer guard via `AuthenticationModule` (`src/auth/auth.module.ts`) with `@Public()` opt-outs; provider in `src/auth/jwt-auth.provider.ts`.
**Authorization:** `AuthorizationModule.forRoot()` with `@Can()` policies (`src/users/users.policy.ts`, `src/shared/authorization/param.ts`).
**API docs:** `@nestjs/swagger` in `src/app/swagger.setup.ts`, gated by `swagger.enabled` config.

---

_Architecture analysis: 2026-12-17_
