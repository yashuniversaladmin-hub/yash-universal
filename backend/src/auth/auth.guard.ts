import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from './auth.types';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const authorization = request.headers.authorization;
    const bearerToken =
      request.headers['x-native-client'] === 'expo' && authorization?.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length)
        : undefined;
    const token = bearerToken ?? request.cookies?.access_token;
    if (!token) throw new UnauthorizedException('Sign in is required.');

    const secret = process.env.AUTH_JWT_SECRET;
    if (!secret) throw new UnauthorizedException('Authentication is not configured.');

    try {
      const payload = verify(token, secret, { audience: 'admin', algorithms: ['HS256'] });
      if (typeof payload === 'string' || !payload.sub || !payload.email || !payload.role) {
        throw new UnauthorizedException('Invalid session.');
      }
      const account = await this.prisma.adminUser.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, role: true, active: true },
      });
      if (!account || !account.active) {
        throw new UnauthorizedException('Administrator account is inactive.');
      }
      request.user = {
        sub: account.id,
        email: account.email,
        role: account.role,
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Session is invalid or expired.');
    }
  }
}
