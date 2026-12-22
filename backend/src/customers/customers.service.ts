import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, Customer } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { generateMembershipCredentials } from '../membership/card-credentials';
import { LoginCustomerDto } from './dto/login-customer.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';

const customerSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  status: true,
  createdAt: true,
} satisfies Prisma.CustomerSelect;

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterCustomerDto) {
    const email = dto.email.trim().toLowerCase();
    const phone = dto.phone.replace(/[\s-]/g, '');
    const passwordHash = await hash(dto.password, 12);

    try {
      const customer = await this.prisma.$transaction(async (tx) => {
        const tier = await tx.membershipTier.findFirst({
          where: { active: true, code: 'SILVER' },
        });
        if (!tier) throw new ConflictException('Membership is not configured yet.');

        const created = await tx.customer.create({
          data: {
            name: dto.name.trim(),
            email,
            phone,
            passwordHash,
          },
        });
        const credentials = generateMembershipCredentials(tier.code);
        const expiresAt = tier.validityDays
          ? new Date(Date.now() + tier.validityDays * 24 * 60 * 60 * 1000)
          : null;

        await tx.membershipCard.create({
          data: {
            customerId: created.id,
            membershipId: credentials.membershipId,
            serialNumber: credentials.serialNumber,
            barcodeNumber: credentials.barcodeNumber,
            tierId: tier.id,
            expiresAt,
          },
        });
        await tx.loyaltyWallet.create({ data: { customerId: created.id } });
        return created;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      return this.session(customer);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A customer account with that email or phone already exists.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Account creation conflicted with another request. Retry once.');
      }
      throw error;
    }
  }

  async login(dto: LoginCustomerDto) {
    const identifier = dto.identifier.trim();
    const customer = await this.prisma.customer.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { phone: identifier.replace(/[\s-]/g, '') },
        ],
      },
    });
    if (!customer || customer.status !== 'ACTIVE' || !(await compare(dto.password, customer.passwordHash))) {
      throw new UnauthorizedException('Email/phone or password is incorrect.');
    }
    return this.session(customer);
  }

  async getProfile(customerId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      select: {
        ...customerSelect,
        membershipCard: {
          include: { tier: true },
        },
        wallet: {
          select: {
            availablePoints: true,
            totalEarned: true,
            totalRedeemed: true,
            lifetimeSpend: true,
          },
        },
      },
    });
    if (!customer || customer.status !== 'ACTIVE') {
      throw new UnauthorizedException('Customer account is unavailable.');
    }
    return customer;
  }

  private session(customer: Customer) {
    const token = sign(
      { email: customer.email, role: 'CUSTOMER' },
      process.env.AUTH_JWT_SECRET ?? '',
      { subject: customer.id, audience: 'customer', expiresIn: 8 * 60 * 60 },
    );
    return {
      token,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
    };
  }

}
