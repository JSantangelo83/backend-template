---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

# Coding Conventions

**Analysis Date:** 2026-12-17

## Naming Patterns

**Files:**

- Feature files are kebab-case, named after the feature in singular or plural and suffixed by role: `src/users/users.service.ts`, `src/users/users.controller.ts`, `src/users/users.module.ts`, `src/users/users.policy.ts`, `src/users/users.repository.ts`, `src/auth/auth.controller.ts`.
- Technology-specific implementations insert the technology as a middle segment: `src/users/user.typeorm.entity.ts`, `src/users/user.typeorm.mapper.ts`, `src/users/users.typeorm.adapter.ts`, `src/integrations/databases/typeorm/base.typeorm.ts`.
- Domain model files use the singular `user.ts` (`src/users/user.ts`) while service/controller/module files use the plural (`users.*`). Follow the existing split: domain types and Zod schemas in `user.ts`, framework wiring in `users.*`.
- DTOs live in a `dtos/` subfolder and end in `.dto.ts`: `src/users/dtos/create-user.dto.ts`, `src/auth/dtos/sign-in.dto.ts`.
- Migrations are timestamp-prefixed, PascalCase-suffixed: `src/database/typeorm/migrations/1797298139677-AddUserRoles.ts`.
- Test files use a kind suffix: `*.unit.spec.ts` (unit, `src/shared/config/configuration.unit.spec.ts`), `*.integration.spec.ts` (`src/users/users.integration.spec.ts`), and `*.e2e.spec.ts` (`test/e2e/authentication.e2e.spec.ts`). Test helper files use `*.setup.ts`, `*.mock.ts`, `*.provisioner.ts`, `*.cleaner.ts`, `*.seeder.ts`.
- Exception: `test/mocks/http.mock.ts`, `test/mocks/password-hasher.mock.ts`. Keep mocks in `test/mocks/`.

**Classes:**

- PascalCase with a role suffix: `UsersService`, `UsersController`, `UsersRepository` (abstract port), `UsersTypeormAdapter` (concrete adapter), `UserTypeormMapper`, `UsersPolicy`, `AppConfigService`, `DatabaseCleaner`.
- DTO classes are created from Zod with `createZodDto`: `export class CreateUserDto extends createZodDto(createUserSchema) {}` (`src/users/dtos/create-user.dto.ts`).
- Policy classes are decorated `@Policy()` and named `<Resource>Policy` (`src/users/users.policy.ts`).

**Functions and methods:**

- camelCase verbs: `create`, `findAll`, `findOne`, `findByEmail`, `findCredentials`, `assignRoles`, `signUp`, `signIn`.
- Repository ports use the same verb set across implementations (`src/shared/base.repository.ts`).
- Factory/helper functions are camelCase: `validateEnv` (`src/shared/config/configuration.ts`), `integrationTestSetup`, `e2eTestSetup`, `adminCredentials`.

**Variables:**

- camelCase. Module-level constants are UPPER_SNAKE_CASE: `DEFAULT_ROLES` (`src/users/user.ts`), `PASSWORD_SIGN_IN` (`src/auth/auth.service.ts`).
- Mapper objects are camelCase-named constants typed by the `Mapper<E, T>` interface: `UserTypeormMapper`.

**Types:**

- Domain types are inferred from Zod schemas, not hand-written: `export type User = z.infer<typeof userSchema>;` (`src/users/user.ts`). Add new domain shapes as Zod schemas first, then infer.
- Schema constants end in `Schema`: `userSchema`, `createUserSchema`, `updateUserSchema`, `roleSchema`, `envSchema`.
- Input types end in `Input` when derived from a schema (`CreateUserInput`, `UpdateUserInput`); repository data types end in `Data` (`NewUserData`) and credential shapes in `Credentials` (`UserCredentials`).
- Use `import type` for type-only imports (`src/users/users.typeorm.adapter.ts`, `src/users/user.typeorm.mapper.ts`).

## Code Style

**Formatting:**

- Prettier (`.prettierrc`): `singleQuote: true`, `trailingComma: "all"`. Default print width and 2-space indent.
- Run `npm run format` to write, `npm run format:check` to verify. Scope: `src/**/*.ts`, `test/**/*.ts`, `*.ts`.
- JSON, JS and Markdown are formatted via lint-staged (`package.json` `lint-staged` key).

**Linting:**

- oxlint (`.oxlintrc.json`) with type-aware mode: `npm run lint` (`oxlint --type-aware src/ test/`).
- Enabled rules beyond defaults: `typescript/no-floating-promises: error`, `no-unused-vars: error`. `typescript/no-explicit-any` is turned off, so `any` is permitted but should still be avoided where a type exists.
- Node environment enabled (`env.node: true`).
- No ESLint or Biome config is present.

**TypeScript settings (`tsconfig.json`):**

- `strict: true`, `strictPropertyInitialization: false`, `emitDecoratorMetadata` and `experimentalDecorators` on (required for Nest DI).
- `module` and `moduleResolution` are `nodenext`: all relative imports end in `.js` (for example `import { UsersService } from './users.service.js';`).
- `types: ["vitest/globals", "node"]`: `describe`, `it`, `expect`, `beforeAll` are globals in tests and need no import.

## Import Organization

**Order (observed):**

1. Node built-ins with the `node:` prefix (`import { randomUUID } from 'node:crypto';`)
2. `@nestjs/*` and third-party packages (`@nestjs/common`, `zod`, `typeorm`, `nestjs-zod`)
3. Relative imports to project code, `.js` extension, parent directories (`../shared/...`) listed after same-directory imports in controllers (`src/users/users.controller.ts`)

No automatic import sorting is configured. Keep the grouping above when adding imports.

**Path Aliases:**

- None in source. `tsconfig.json` has no `paths`. Use relative paths.
- `vitest.config.ts` sets `resolve: { tsconfigPaths: true }`, so aliases added later will work in tests.

**Barrel files:**

- Not used. Import directly from the defining file (for example `../users/users.repository.js`, not an index).

## Error Handling

**Patterns:**

- Throw Nest HTTP exceptions from services, not from controllers or repositories: `ConflictException` in `src/users/users.service.ts` on duplicate email, `NotFoundException` on missing user (`` `User ${id} not found` ``), `UnauthorizedException('Invalid email or password')` in `src/auth/auth.service.ts`.
- Repositories and adapters return `null` or `false` for "not found" and never throw for it: `findOne` returns `T | null`, `remove` returns `boolean` (`src/shared/base.repository.ts`). The service decides the HTTP error.
- Sign-in does not reveal whether the email exists. It verifies the password against `credentials?.passwordHash` and throws one generic error (`src/auth/auth.service.ts`).
- Configuration errors fail fast at boot: `validateEnv` throws `Error` with `z.prettifyError` output listing invalid variables (`src/shared/config/configuration.ts`).
- Request validation errors are handled globally by the `APP_PIPE` Zod pipe in `src/app/app.module.ts`, which uses `createZodValidationPipe({ strictSchemaDeclaration: true })`. Do not add per-controller `ValidationPipe`.
- No `try/catch` blocks exist in `src/`. Let errors propagate to Nest's exception filter.

**Example (service-level 404):**

```typescript
async findOne(id: string) {
  const user = await this.usersRepository.findOne(id);
  if (!user) throw new NotFoundException(`User ${id} not found`);
  return user;
}
```

## Logging

**Framework:** None configured. No `Logger` or `console.*` calls in `src/`.

**Patterns:**

- Do not add `console.log` to production code. If logging is needed, use Nest's `Logger` from `@nestjs/common` in the owning service.

## Comments

**When to Comment:**

- Comments explain non-obvious reasons, not what the code does. Examples: `// SWC instead of Vite's oxc: ...` in `vitest.config.ts`, `// real axios rejects on 4xx/5xx, so the mock does too` in `test/mocks/http.mock.ts`.
- File header comments are used in some files as a path marker: `// users/users.typeorm.adapter.ts`, `// src/users/users.integration.spec.ts`, `// integrations/databases/typeorm/base.typeorm.ts`. Keep this for new files that mirror the existing style, optional.
- Hygen injection markers (`// hygen:imports`, `// hygen:modules`) in `src/app/app.module.ts` must stay in place. Generators insert code at these markers.

**JSDoc/TSDoc:**

- Not used in the codebase. Types are self-documenting through Zod schemas and `@ApiParam` decorators (`src/users/users.controller.ts`).

## Function Design

**Size:** Services and controllers are thin one-liners delegating to the next layer (`UsersController` methods call `UsersService`). Keep business logic in services.

**Parameters:**

- Route params are bound through a DTO, not raw strings: `@Param() { id }: UserIdParamsDto`, where `UserIdParamsDto` is `userSchema.pick({ id: true })` (`src/users/dtos/user-id-params.dto.ts`).
- Multiple inputs are positional (`update(id, changes)`), not option objects.
- Body DTOs: `@Body() body: CreateUserDto`.

**Return Values:**

- Services return domain objects (plain objects typed by Zod inference), not entities.
- Controllers return what the service returns; Nest serializes it.
- `void` for `remove` (throws on not found).

## Module Design

**Exports:**

- Each feature is a Nest module in `src/<feature>/<feature>.module.ts` that declares its controllers, providers and exports the service other modules need (`src/users/users.module.ts` exports `UsersService`).
- Persistence is ports-and-adapters: the abstract class `UsersRepository` (`src/users/users.repository.ts`) is the port; `UsersTypeormAdapter` (`src/users/users.typeorm.adapter.ts`) is bound to it in `src/app/typeorm-adapters.module.ts`. Services depend on the abstract class only.
- Abstract classes (not interfaces) are used as DI tokens because they exist at runtime.

**Barrel Files:** Not used.

## Adding a Resource

- Use the Hygen generator: `npm run generate:resource` (`_templates/resource/new/`). It generates the module, controller, service, repository port, TypeORM adapter, entity, mapper, DTOs, policy, and integration and e2e spec files, and injects into `app.module.ts` and `typeorm-adapters.module.ts` at the hygen markers.
- Follow the same layout by hand if not using the generator.

## Validation

- Zod v4 is the single validation source: `z.email()`, `z.uuid()`, `z.stringbool()`, `z.prettifyError()`. Use the top-level `z.*` constructors (not `z.string().email()`).
- Compose schemas with `.pick()`, `.partial()`, `.extend()` (see `src/users/user.ts`).
- Environment variables are coerced in the schema (`z.coerce.number()`, `z.stringbool()`) in `src/shared/config/configuration.ts`.

---

_Convention analysis: 2026-12-17_
