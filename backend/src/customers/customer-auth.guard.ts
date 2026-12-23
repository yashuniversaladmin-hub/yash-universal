import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { verify } from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { getAllowedOrigins } from '../shared/origin.validation';
import { AuthenticatedCustomer } from './customer-auth.types';

type CustomerRequest = Request & { customer?: AuthenticatedCustomer };

@Injectable()
export class CustomerAuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CustomerRequest>();
    const authorization = request.headers.authorization;
    const bearerToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
    const cookieToken = request.cookies?.customer_access_token as string | undefined;
    const token = bearerToken ?? cookieToken;
    if (!token) throw new UnauthorizedException('Customer sign in is required.');

    const secret = process.env.AUTH_JWT_SECRET;
    if (!secret) throw new UnauthorizedException('Authentication is not configured.');

    try {
      const payload = verify(token, secret, { audience: 'customer', algorithms: ['HS256'] });
      if (typeof payload === 'string' || !payload.sub || !payload.email || payload.role !== 'CUSTOMER') {
        throw new UnauthorizedException('Invalid customer session.');
      }

      if (!bearerToken && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
        const origin = request.headers.origin;
        const allowedOrigins = getAllowedOrigins('CUSTOMER_ORIGIN', 'http://localhost:3001,http://localhost:3101');
        if (!origin || !allowedOrigins.includes(origin)) {
          throw new ForbiddenException('Customer request origin is not allowed.');
        }
      }

      const customer = await this.prisma.customer.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, status: true },
      });
      if (!customer || customer.status !== 'ACTIVE') {
        throw new UnauthorizedException('Customer account is unavailable.');
      }

      request.customer = {
        sub: customer.id,
        email: customer.email,
        role: 'CUSTOMER',
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException || error instanceof ForbiddenException) throw error;
      throw new UnauthorizedException('Customer session is invalid or expired.');
    }
  }
}
