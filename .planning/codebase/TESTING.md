---
last_mapped_commit: c51d7d1a6cb30326673589ef806e40d8c9550588
last_mapped_at: 2026-12-17
---

# Testing Patterns

**Analysis Date:** 2026-12-17

## Test Framework

**Runner:**

- Vitest `^4.1.2` (devDependency in `package.json`)
- Config: `vitest.config.ts`
- Plugin: `unplugin-swc` (`swc.vite()`) for decorator metadata, required by Nest DI. Coverage ignores SWC helper branches.
- Globals enabled (`test.globals: true`). `describe`, `it`, `expect`, `beforeAll` need no import in test files; `vitest/globals` is in `tsconfig.json` types.

**Assertion Library:**

- Vitest `expect` (Jest-compatible matchers: `toBe`, `toEqual`, `toHaveProperty`, `rejects.toThrow`, `expect.arrayContaining`, `expect.any`)
- HTTP assertions: `supertest` `^7.0.0` with `.expect(status)` chaining (`test/e2e/authentication.e2e.spec.ts`)

**Run Commands:**

```bash
npm run test:unit            # Unit tests (*.unit.spec.ts), no database
npm run test:integration     # Integration tests against a real Postgres
npm run test:e2e             # Full HTTP tests via supertest against AppModule
npm run test:all             # All three projects
npm run test:watch           # Unit tests in watch mode
npm run test:cov             # Unit coverage
npm run test:integration:cov # Integration coverage
npm run test:e2e:cov         # E2E coverage
npm run test:all:cov         # Everything with coverage (used by CI)
npm run test:debug           # Unit tests with inspector, no file parallelism
```

## Test Projects

`vitest.config.ts` defines three Vitest projects, each extending the base config:

| Project       | Include glob                                                                | Global setup                 | Worker setup                 |
| ------------- | --------------------------------------------------------------------------- | ---------------------------- | ---------------------------- |
| `unit`        | `**/*.unit.spec.ts`                                                         | none                         | none                         |
| `integration` | `src/**/*.integration.spec.ts`, `test/integration/**/*.integration.spec.ts` | `test/setup/global-setup.ts` | `test/setup/worker.setup.ts` |
| `e2e`         | `test/e2e/**/*.e2e.spec.ts`                                                 | `test/setup/global-setup.ts` | `test/setup/worker.setup.ts` |

Any new spec must match one of these globs or it will not run. A file named `*.spec.ts` alone (no `unit`/`integration`/`e2e` kind) is not picked up by any project.

## Test File Organization

**Location:**

- Integration specs are co-located with the feature in `src/`: `src/users/users.integration.spec.ts`, `src/database/typeorm/seeds/seeders.integration.spec.ts`.
- Unit specs are co-located: `src/shared/config/configuration.unit.spec.ts`.
- E2E specs and shared setup live in `test/e2e/`.
- Infrastructure-level specs (testing the test harness) live in `test/integration/` and `test/e2e/`: `test/integration/integration-setup.integration.spec.ts`, `test/e2e/e2e-setup.e2e.spec.ts`.

**Naming:**

- `<feature>.unit.spec.ts`, `<feature>.integration.spec.ts`, `<feature>.e2e.spec.ts`.
- E2E feature specs use the feature name: `authentication.e2e.spec.ts`, `users-authorization.e2e.spec.ts`.

**Structure:**

```
src/<feature>/
  <feature>.integration.spec.ts      # calls controllers/services through DI
test/
  setup/        global-setup.ts, worker.setup.ts        (Vitest project hooks)
  database/     database.provisioner.ts, database.cleaner.ts, database.seeder.ts, typeorm.discovery.ts
  integration/  integration.setup.ts (shared helper), *.integration.spec.ts
  e2e/          e2e.setup.ts (shared helper), *.e2e.spec.ts
  mocks/        http.mock.ts, password-hasher.mock.ts
  vitest-context.d.ts   # augments ProvidedContext with workerDatabases
```

## Test Structure

**Suite Organization:**
Nested `describe` per method or behaviour, with one `it` per outcome. Pattern from `src/users/users.integration.spec.ts`:

```typescript
describe('Users (integration)', () => {
  const t = integrationTestSetup();
  const controller = () => t.get(UsersController);

  const newUser = {
    name: 'Ana',
    email: 'ana@example.com',
    password: 'supersecret123',
  };

  describe('create', () => {
    it('creates a user', async () => {
      const user = await controller().create(newUser);
      expect(user.id).toBeDefined();
    });

    it('throws when the user does not exist', async () => {
      await expect(controller().findOne({ id: randomUUID() })).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
```

**Patterns:**

- Describe-block names: the unit under test, with `(integration)` or `(e2e)` suffix at the top level.
- `it` titles state the outcome: `'creates a user'`, `'throws when the user does not exist'`, `'cannot list users'`, `"cannot view someone else's account"`, `'rejects an email that is already registered'`.
- Setup is delegated to a helper that returns an accessor, not inline `beforeAll`:
  - Integration: `const t = integrationTestSetup();` then `t.get(SomeToken)` (`test/integration/integration.setup.ts`)
  - E2E: `const t = e2eTestSetup();` then `t.request().get(path)` and `t.get(Token)` (`test/e2e/e2e.setup.ts`)
- Parameterised suites use `describe.each` over a list: `describe.each(seeders.map((Seeder) => [Seeder.name, Seeder] as const))` in `src/database/typeorm/seeds/seeders.integration.spec.ts`.
- Per-test state is reset by `beforeEach` in the helper (`DatabaseCleaner.clean` then `DatabaseSeeder.seed`). Do not rely on order between `it` blocks.
- Shared fixtures are `const` objects at the top of the `describe` (`newUser`).

**Setup/teardown:**

- Helper hooks are passed as options: `integrationTestSetup({ modules, beforeAll, beforeEach, afterEach, afterAll })` and `e2eTestSetup({...})`. Use these instead of writing additional top-level hooks.
- The helper compiles `Test.createTestingModule({ imports: [AppModule] })` by default, overrides `PasswordHasher` with `PasswordHasherMock`, and calls `module.init()` / `app.close()` in `afterAll`.

## Mocking

**Framework:** Vitest mocks are `vi.fn()` / `vi.mock()` (project is ESM, see `AGENTS.md`). Do not use `jest.fn()`. Current specs use no `vi.fn` or `vi.mock`; doubles are hand-written classes and DI overrides.

**Patterns:**

Override a Nest provider with a test double (`test/integration/integration.setup.ts`, `test/e2e/e2e.setup.ts`):

```typescript
Test.createTestingModule({ imports: options.modules ?? [AppModule] })
  .overrideProvider(PasswordHasher)
  .useClass(PasswordHasherMock)
  .compile();
```

Subclass a real class with cheaper settings (`test/mocks/password-hasher.mock.ts`):

```typescript
export class PasswordHasherMock extends PasswordHasher {
  constructor() {
    super({ logN: 10 });
  }
}
```

Hand-written HTTP double that mimics axios, including rejection on 4xx/5xx (`test/mocks/http.mock.ts`):

```typescript
export class HttpServiceMock {
  constructor(private data: HttpMockData) {}
  get<T>(url: string) {
    return this.respond<T>('GET', url);
  }
  // respond() throws for unmocked keys: `No HTTP mock for "GET /x"`
}
```

**What to Mock:**

- Slow or external-cost collaborators: password hashing (use `PasswordHasherMock`, `logN: 10`).
- External HTTP services: use `HttpServiceMock` with a `'METHOD /url'` keyed map; unmocked calls throw so tests fail loudly.
- Providers you need to swap for a test double via `overrideProvider`.

**What NOT to Mock:**

- The database. Integration and e2e tests use a real Postgres (see Database section). Do not mock repositories or TypeORM in integration/e2e.
- Authorization policies and guards. E2E tests exercise them through real tokens (`test/e2e/users-authorization.e2e.spec.ts`).
- Zod schemas and validation pipes. Tests call `createUserSchema.parse(...)` on real schemas.

## Fixtures and Factories

**Test Data:**

- Inline literal objects are the norm. Example from `src/users/users.integration.spec.ts`:

```typescript
const newUser = {
  name: 'Ana',
  email: 'ana@example.com',
  password: 'supersecret123',
};
await controller().create({ ...newUser, email: 'bob@example.com' });
```

- Derive variants with spread: `{ ...newUser, email: 'bob@example.com' }`.
- Seeded fixtures: `test/database/database.seeder.ts` runs the seeders from `src/database/typeorm/seeds/` (see `seeder.dependencies.ts`); `adminCredentials()` from `src/database/typeorm/seeds/users.seeder.ts` gives the seeded admin login.
- Auth helper in e2e: `signUp(email)` returns `{ token, id }`, reusing the real `/auth/sign-up` endpoint (`test/e2e/users-authorization.e2e.spec.ts`).

**Location:**

- Seeders: `src/database/typeorm/seeds/` (`users.seeder.ts`, `seeder.dependencies.ts`).
- Test-only seeding orchestration: `test/database/database.seeder.ts`.
- No `fixtures/` or `factories/` directory exists.

## Database for Tests

- Each Vitest worker gets its own Postgres database, provisioned in `test/setup/global-setup.ts`:
  1. `DatabaseProvisioner.dropAll()`
  2. `createTemplate(seeder)` builds a template DB with migrations and seeds
  3. `cloneTemplateForWorkers()` clones it per worker
  4. Names are passed to workers via `project.provide('workerDatabases', ...)`
- `test/setup/worker.setup.ts` assigns `process.env.DB_NAME` from `VITEST_POOL_ID`.
- Safety guard: `assertTestDatabase` in `global-setup.ts` refuses to run unless `DB_NAME` ends with `_test`. Keep this guard; the setup drops databases.
- Between tests, `DatabaseCleaner` runs `TRUNCATE ... RESTART IDENTITY CASCADE` over all `public` tables except `migrations` (`test/database/database.cleaner.ts`), then `DatabaseSeeder` re-seeds.
- Env for tests comes from `.env.test` via `loadEnv('test', ...)` in `vitest.config.ts`. Do not commit real secrets there.
- CI runs against `postgres:17` (`.circleci/config.yml`) with `DB_USER=test`, `DB_PASSWORD=test`.

## Coverage

**Requirements:** Enforced at 90% for lines, statements, functions and branches (`vitest.config.ts` `coverage.thresholds`). Commit `6ce496c` added this gate.

**Scope:**

- Included: `src/**/*.ts`
- Excluded: `src/**/*.spec.ts`, `src/main.ts`, `src/cli/**`, `src/database/typeorm/migrations/**`, `src/app/swagger.setup.ts`

**Reporters:** `text`, `html`, `lcov` (lcov is read by CI coveralls).

**View Coverage:**

```bash
npm run test:all:cov
open coverage/index.html
```

Coverage is written to `coverage/` (gitignored).

## Test Types

**Unit Tests:**

- Scope: pure functions and small logic with no Nest container or database.
- Only example: `src/shared/config/configuration.unit.spec.ts` tests `validateEnv` with an inline Zod schema.
- Name file `*.unit.spec.ts` so the `unit` project picks it up.

**Integration Tests:**

- Scope: a feature's controllers and services through the real Nest DI container and real Postgres. Call controller methods directly (not HTTP) and assert returned objects or thrown Nest exceptions.
- Built with `integrationTestSetup()` from `test/integration/integration.setup.ts`. Default imports `AppModule`; pass `modules` to narrow.
- Examples: `src/users/users.integration.spec.ts`, `src/database/typeorm/seeds/seeders.integration.spec.ts`, `test/integration/integration-setup.integration.spec.ts`.

**E2E Tests:**

- Framework: supertest against a real Nest HTTP app built with `setupApp` (global prefix, `health` excluded).
- Built with `e2eTestSetup()` from `test/e2e/e2e.setup.ts`.
- Use for: HTTP status codes, auth flows, 401/403 behaviour, request validation (400), 409 conflicts.
- Examples: `test/e2e/authentication.e2e.spec.ts`, `test/e2e/users-authorization.e2e.spec.ts`.
- Scope rule from `AGENTS.md`: when no testing instruction is given, cover changed behaviour with focused tests, not broad e2e suites.

## Common Patterns

**Async Testing:**

```typescript
it('returns the user', async () => {
  const created = await controller().create(newUser);
  const user = await controller().findOne({ id: created.id });
  expect(user.email).toBe(newUser.email);
});
```

**Error Testing (integration, thrown Nest exception):**

```typescript
await expect(
  controller().update({ id: randomUUID() }, { name: 'x' }),
).rejects.toThrow(NotFoundException);
```

**Error Testing (e2e, HTTP status):**

```typescript
await t.request().get(`/users/${otherId}`).set(bearer(userToken)).expect(403);
```

**Auth in E2E:**

```typescript
const { body } = await t
  .request()
  .post('/auth/sign-in')
  .send({ email, password })
  .expect(200);
adminToken = body.accessToken;
// then: .set({ Authorization: `Bearer ${adminToken}` })
```

**Repository assertions (integration):**

```typescript
const credentials = await t.get(UsersRepository).findCredentials(newUser.email);
expect(credentials!.passwordHash).not.toBe(newUser.password);
```

**Parameterised (`describe.each`):**

```typescript
describe.each(seeders.map((Seeder) => [Seeder.name, Seeder] as const))(
  '%s',
  (_name, Seeder) => {
    /* ... */
  },
);
```

## Gaps

- Only one unit spec exists. Pure helpers in `src/` (for example `src/shared/authorization/param.ts`, `src/shared/base.repository.ts`'s `BaseTypeorm` logic) are covered only indirectly.
- `UsersPolicy` and `AuthService` have no direct unit tests; they are covered through e2e.
- `test/mocks/http.mock.ts` has no consumer spec in the repo.

---

_Testing analysis: 2026-12-17_
