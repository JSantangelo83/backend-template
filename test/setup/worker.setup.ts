import { inject } from 'vitest';

const workerDatabases = inject('workerDatabases');
const name = workerDatabases[Number(process.env.VITEST_POOL_ID) - 1];

if (!name) {
  throw new Error(
    `No test database for VITEST_POOL_ID=${process.env.VITEST_POOL_ID} (have ${workerDatabases.length})`,
  );
}

process.env.DB_NAME = name;
