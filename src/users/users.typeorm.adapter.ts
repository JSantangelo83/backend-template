// users/users.typeorm.adapter.ts
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTypeorm } from '../integrations/databases/typeorm/base.typeorm.js';
import type { User } from './user.js';
import { UserEntity } from './user.typeorm.entity.js';
import { UserTypeormMapper } from './user.typeorm.mapper.js';
import type { NewUserData, UsersRepository } from './users.repository.js';

@Injectable()
export class UsersTypeormAdapter
  extends BaseTypeorm<UserEntity, User, NewUserData>
  implements UsersRepository
{
  constructor(dataSource: DataSource) {
    super(dataSource.getRepository(UserEntity), UserTypeormMapper);
  }

  async findByEmail(email: string) {
    const entity = await this.repo.findOneBy({ email });
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async findCredentials(email: string) {
    const entity = await this.repo.findOneBy({ email });
    return entity
      ? {
          user: this.mapper.toDomain(entity),
          passwordHash: entity.passwordHash,
        }
      : null;
  }
}
