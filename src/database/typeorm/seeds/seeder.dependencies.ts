import { PasswordHasher } from '@nestjs/authentication';

export interface SeederDependencies {
  passwordHasher: PasswordHasher;
}

export const defaultSeederDependencies = (): SeederDependencies => ({
  passwordHasher: new PasswordHasher(),
});
