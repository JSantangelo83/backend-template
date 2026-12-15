import { BaseRepository } from '../shared/base.repository.js';
import type { User } from './user.js';

export type NewUserData = Omit<User, 'id'> & { passwordHash: string };
export type UserCredentials = { user: User; passwordHash: string };

export abstract class UsersRepository extends BaseRepository<
  User,
  NewUserData
> {
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findCredentials(email: string): Promise<UserCredentials | null>;
}
