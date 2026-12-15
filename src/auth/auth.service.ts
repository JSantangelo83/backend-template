import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import type { CreateUserInput } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';
import { UsersService } from '../users/users.service.js';

const PASSWORD_SIGN_IN = {
  method: 'password',
  claims: { amr: ['pwd'] },
} as const;

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private usersRepository: UsersRepository,
    private passwordHasher: PasswordHasher,
    private tokenService: TokenService,
  ) {}

  async signUp(input: CreateUserInput) {
    const user = await this.usersService.create(input);
    return this.tokenService.issue(user.id, PASSWORD_SIGN_IN);
  }

  async signIn(email: string, password: string) {
    const credentials = await this.usersRepository.findCredentials(email);
    const valid = await this.passwordHasher.verify(
      password,
      credentials?.passwordHash,
    );
    if (!valid || !credentials)
      throw new UnauthorizedException('Invalid email or password');
    return this.tokenService.issue(credentials.user.id, PASSWORD_SIGN_IN);
  }

  refresh(refreshToken: string) {
    return this.tokenService.refresh(refreshToken);
  }

  signOut(refreshToken: string) {
    return this.tokenService.revoke(refreshToken);
  }
}
