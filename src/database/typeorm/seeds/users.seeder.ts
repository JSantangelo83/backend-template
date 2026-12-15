import type { DataSource } from 'typeorm';
import type { Seeder } from 'typeorm-extension';
import { configuration } from '../../../shared/config/configuration.js';
import { createUserSchema } from '../../../users/user.js';
import { UserEntity } from '../../../users/user.typeorm.entity.js';
import {
  defaultSeederDependencies,
  SeederDependencies,
} from './seeder.dependencies.js';

export function adminCredentials() {
  const { name, password } = configuration().admin;
  return {
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    password,
  };
}

export default class UsersSeeder implements Seeder {
  constructor(
    private dependencies: SeederDependencies = defaultSeederDependencies(),
  ) {}

  async run(dataSource: DataSource) {
    const admin = createUserSchema.parse(adminCredentials());

    const repository = dataSource.getRepository(UserEntity);
    if (await repository.existsBy({ email: admin.email })) return;

    await repository.insert({
      name: admin.name,
      email: admin.email,
      roles: ['admin'],
      passwordHash: await this.dependencies.passwordHasher.hash(admin.password),
    });
  }
}
