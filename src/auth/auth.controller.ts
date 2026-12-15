import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { RefreshTokenDto } from './dtos/refresh-token.dto.js';
import { SignInDto } from './dtos/sign-in.dto.js';
import { SignUpDto } from './dtos/sign-up.dto.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sign-up')
  signUp(@Body() body: SignUpDto) {
    return this.authService.signUp(body);
  }

  @Post('sign-in')
  @HttpCode(200)
  signIn(@Body() body: SignInDto) {
    return this.authService.signIn(body.email, body.password);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() body: RefreshTokenDto) {
    return this.authService.refresh(body.refreshToken);
  }

  @Post('sign-out')
  @HttpCode(204)
  signOut(@Body() body: RefreshTokenDto) {
    return this.authService.signOut(body.refreshToken);
  }
}
