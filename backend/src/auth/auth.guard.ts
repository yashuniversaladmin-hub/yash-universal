import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { AuthenticatedUser } from './auth.types';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const authorization = request.headers.authorization;
    const bearerToken =
      request.headers['x-native-client'] === 'expo' && authorization?.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length)
        : undefined;
    const token = bearerToken ?? request.cookies?.access_token;
    if (!token) throw new UnauthorizedException('Sign in is required.');

    try {
      const payload = verify(token, process.env.AUTH_JWT_SECRET ?? '', { audience: 'admin' });
      if (typeof payload === 'string' || !payload.sub || !payload.email || !payload.role) {
        throw new UnauthorizedException('Invalid session.');
      }
      request.user = {
        sub: payload.sub,
        email: payload.email,
        role: payload.role as AuthenticatedUser['role'],
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Session is invalid or expired.');
    }
  }
}
