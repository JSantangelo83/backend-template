import { Policy, type PolicyBefore } from '@nestjs/authorization';
import type { User } from './user.js';

@Policy()
export class UsersPolicy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.roles.includes('admin')) return true;
  }

  list(_user: User | null) {
    return false;
  }

  view(user: User | null, id: string) {
    return user?.id === id;
  }

  update(user: User | null, id: string) {
    return user?.id === id;
  }

  create(_user: User | null) {
    return false;
  }

  remove(_user: User | null) {
    return false;
  }

  assignRoles(_user: User | null) {
    return false;
  }
}
