---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.policy.ts
---
import { Policy, type PolicyBefore } from '@nestjs/authorization';
import type { User } from '../users/user.js';

@Policy()
export class <%= PascalPlural %>Policy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.roles.includes('admin')) return true;
  }

  list(_user: User | null) {
    return false;
  }

  view(_user: User | null) {
    return false;
  }

  create(_user: User | null) {
    return false;
  }

  update(_user: User | null) {
    return false;
  }

  remove(_user: User | null) {
    return false;
  }
}
