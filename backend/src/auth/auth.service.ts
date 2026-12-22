import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AdminUser } from '@prisma/client';
import { compare } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.adminUser.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });
    if (!user || !user.active || !(await compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    const token = sign(
      { email: user.email, role: user.role },
      process.env.AUTH_JWT_SECRET ?? '',
      { subject: user.id, audience: 'admin', expiresIn: 8 * 60 * 60 },
    );
    return { token, user: this.publicUser(user) };
  }

  private publicUser(user: AdminUser) {
    return { id: user.id, email: user.email, displayName: user.displayName, role: user.role };
  }
}
