import { PasswordHasher } from '@nestjs/authentication';
import type { DataSource } from 'typeorm';
import type { Seeder } from 'typeorm-extension';
import { configuration } from '../../../shared/config/configuration.js';
import { createUserSchema } from '../../../users/user.js';
import { UserEntity } from '../../../users/user.typeorm.entity.js';

export default class UsersSeeder implements Seeder {
  async run(dataSource: DataSource) {
    const { name, password } = configuration().admin;
    const admin = createUserSchema.parse({
      name,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      password,
    });

    const repository = dataSource.getRepository(UserEntity);
    if (await repository.existsBy({ email: admin.email })) return;

    const passwordHasher = new PasswordHasher();
    await repository.insert({
      name: admin.name,
      email: admin.email,
      roles: ['admin'],
      passwordHash: await passwordHasher.hash(admin.password),
    });
  }
}
