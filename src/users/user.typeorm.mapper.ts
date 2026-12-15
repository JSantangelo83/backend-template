import type { Mapper } from '../integrations/databases/typeorm/base.typeorm.js';
import type { User } from './user.js';
import type { UserEntity } from './user.typeorm.entity.js';

export const UserTypeormMapper: Mapper<UserEntity, User> = {
  toDomain: (entity) => ({
    id: entity.id,
    name: entity.name,
    email: entity.email,
    roles: entity.roles,
  }),
};
