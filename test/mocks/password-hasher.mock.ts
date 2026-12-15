import { PasswordHasher } from '@nestjs/authentication';

export class PasswordHasherMock extends PasswordHasher {
  constructor() {
    super({ logN: 10 });
  }
}
