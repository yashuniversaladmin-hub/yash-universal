import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { AuthenticatedCustomer } from './customer-auth.types';

type CustomerRequest = Request & { customer?: AuthenticatedCustomer };

@Injectable()
export class CustomerAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<CustomerRequest>();
    const authorization = request.headers.authorization;
    const bearerToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
    const cookieToken = request.cookies?.customer_access_token as string | undefined;
    const token = bearerToken ?? cookieToken;
    if (!token) throw new UnauthorizedException('Customer sign in is required.');

    try {
      const payload = verify(token, process.env.AUTH_JWT_SECRET ?? '', { audience: 'customer' });
      if (typeof payload === 'string' || !payload.sub || !payload.email || payload.role !== 'CUSTOMER') {
        throw new UnauthorizedException('Invalid customer session.');
      }

      if (!bearerToken && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
        const origin = request.headers.origin;
        const allowedOrigins = [
          process.env.CUSTOMER_ORIGIN ?? 'http://localhost:3001,http://localhost:3101',
        ]
          .join(',')
          .split(',')
          .map((value) => value.trim());
        if (!origin || !allowedOrigins.includes(origin)) {
          throw new ForbiddenException('Customer request origin is not allowed.');
        }
      }

      request.customer = {
        sub: payload.sub,
        email: payload.email,
        role: 'CUSTOMER',
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof ForbiddenException) throw error;
      throw new UnauthorizedException('Customer session is invalid or expired.');
    }
  }
}
