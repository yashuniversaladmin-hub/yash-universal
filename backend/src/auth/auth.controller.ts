import {
  Body,
  Controller,
  Get,
  HttpCode,
  Headers,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { assertAllowedOriginIfPresent } from '../shared/origin.validation';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { AuthenticatedUser } from './auth.types';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in and set an HTTP-only session cookie' })
  async login(
    @Body() dto: LoginDto,
    @Headers('x-native-client') nativeClient: string | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    assertAllowedOriginIfPresent(
      request,
      'ADMIN_ORIGIN',
      'http://localhost:3002',
      'Admin request origin is not allowed.',
    );
    const result = await this.authService.login(dto);
    response.cookie('access_token', result.token, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000,
    });
    return nativeClient === 'expo'
      ? { user: result.user, accessToken: result.token }
      : { user: result.user };
  }

  @Post('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Clear the current session cookie' })
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertAllowedOriginIfPresent(
      request,
      'ADMIN_ORIGIN',
      'http://localhost:3002',
      'Admin request origin is not allowed.',
    );
    response.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Return current authenticated administrator' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return { id: user.sub, email: user.email, role: user.role };
  }
}
