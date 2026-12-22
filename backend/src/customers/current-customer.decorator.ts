import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedCustomer } from './customer-auth.types';

export const CurrentCustomer = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedCustomer | undefined => {
    const request = context.switchToHttp().getRequest<Request & { customer?: AuthenticatedCustomer }>();
    return request.customer;
  },
);
