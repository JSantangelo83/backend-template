import type { DataSource } from 'typeorm';

export class DatabaseCleaner {
  async clean(dataSource: DataSource) {
    const tables: { tablename: string }[] = await dataSource.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'migrations'`,
    );

    if (tables.length === 0) return;

    const list = tables.map(({ tablename }) => `"${tablename}"`).join(', ');
    await dataSource.query(`TRUNCATE ${list} RESTART IDENTITY CASCADE`);
  }
}
