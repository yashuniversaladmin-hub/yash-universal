import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { assertAllowedOriginIfPresent } from '../shared/origin.validation';
import { CustomerAuthGuard } from './customer-auth.guard';
import { CurrentCustomer } from './current-customer.decorator';
import { AuthenticatedCustomer } from './customer-auth.types';
import { CustomersService } from './customers.service';
import { LoginCustomerDto } from './dto/login-customer.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';

@ApiTags('customer-auth')
@Controller('customers/auth')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a customer and create their digital membership card and points wallet' })
  async register(
    @Body() dto: RegisterCustomerDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    assertAllowedOriginIfPresent(
      request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001,http://localhost:3101',
      'Customer request origin is not allowed.',
    );
    const result = await this.customers.register(dto);
    this.setSessionCookie(response, result.token);
    return this.sessionResponse(request, result);
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in a customer using their email or phone and password' })
  async login(
    @Body() dto: LoginCustomerDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    assertAllowedOriginIfPresent(
      request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001,http://localhost:3101',
      'Customer request origin is not allowed.',
    );
    const result = await this.customers.login(dto);
    this.setSessionCookie(response, result.token);
    return this.sessionResponse(request, result);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertAllowedOriginIfPresent(
      request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001,http://localhost:3101',
      'Customer request origin is not allowed.',
    );
    response.clearCookie('customer_access_token', {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'strict',
      path: '/',
    });
    return { success: true };
  }

  @Get('me')
  @UseGuards(CustomerAuthGuard)
  @ApiCookieAuth('customer_access_token')
  @ApiOperation({ summary: 'Return the signed-in customer profile and membership summary' })
  me(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.customers.getProfile(customer.sub);
  }

  private setSessionCookie(response: Response, token: string) {
    response.cookie('customer_access_token', token, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000,
    });
  }

  private sessionResponse(request: Request, result: Awaited<ReturnType<CustomersService['register']>>) {
    return {
      customer: result.customer,
      ...(request.headers['x-native-client'] === 'expo' ? { accessToken: result.token } : {}),
    };
  }
}
