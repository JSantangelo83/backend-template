import { BaseRepository } from '../shared/base.repository.js';
import type { User } from './user.js';

export abstract class UsersRepository extends BaseRepository<User> {
  
}