import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { JwtAuth } from './jwt-auth.provider.js';
import './auth-types.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { AppConfigService } from '../shared/config/config.service.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthorizationModule } from '@nestjs/authorization';

@Module({
  imports: [
    AuthenticationModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (appConfigService: AppConfigService) => ({
        accessToken: {
          key: appConfigService.auth.jwtSecret,
          issuer: appConfigService.app.name,
          audience: appConfigService.app.name,
          ttl: '15m',
        },
        refreshToken: { ttl: '30d', absoluteTtl: '90d' },
      }),
    }),
    AuthorizationModule.forRoot(),
    UsersModule,
  ],
  providers: [JwtAuth, AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
