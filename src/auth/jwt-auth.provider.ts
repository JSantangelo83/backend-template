import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import type { User } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';
import { AppConfigService } from '../shared/config/config.service.js';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private usersRepository: UsersRepository,
    authenticationRegistry: AuthenticationRegistry,
    appConfigService: AppConfigService,
  ) {
    super({ realm: appConfigService.app.name });
    authenticationRegistry.registerProvider(this);
  }

  validate({ sub }: JwtClaims) {
    return sub ? this.usersRepository.findOne(sub) : null;
  }
}
