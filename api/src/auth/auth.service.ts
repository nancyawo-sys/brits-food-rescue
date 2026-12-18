import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'BUSINESS' | 'ORGANISATION';
  address: string;
  latitude: number;
  longitude: number;
  capacityPortions?: number;
  hasTransport?: boolean;
}

export interface LoginBody {
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private async token(user: { id: number; role: string; email: string }) {
    const access_token = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
      email: user.email,
    });
    return { access_token, role: user.role };
  }

  async register(b: RegisterBody) {
    if (
      !b.name ||
      !b.email ||
      !b.password ||
      !b.address ||
      typeof b.latitude !== 'number' ||
      typeof b.longitude !== 'number'
    ) {
      throw new BadRequestException(
        'name, email, password, address, latitude and longitude are required',
      );
    }
    if (b.role !== 'BUSINESS' && b.role !== 'ORGANISATION') {
      throw new BadRequestException('role must be BUSINESS or ORGANISATION');
    }
    if (b.password.length < 8) {
      throw new BadRequestException('password must be at least 8 characters');
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: b.email },
    });
    if (existing) {
      throw new ConflictException('That email is already registered');
    }

    const passwordHash = await hash(b.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: b.name,
        email: b.email,
        phone: b.phone,
        passwordHash,
        role: b.role,
        business:
          b.role === 'BUSINESS'
            ? {
                create: {
                  name: b.name,
                  address: b.address,
                  latitude: b.latitude,
                  longitude: b.longitude,
                },
              }
            : undefined,
        organisation:
          b.role === 'ORGANISATION'
            ? {
                create: {
                  name: b.name,
                  address: b.address,
                  latitude: b.latitude,
                  longitude: b.longitude,
                  capacityPortions: b.capacityPortions ?? 0,
                  hasTransport: b.hasTransport ?? false,
                },
              }
            : undefined,
      },
    });
    return this.token(user);
  }

  async login(b: LoginBody) {
    const user = await this.prisma.user.findUnique({
      where: { email: b.email ?? '' },
    });
    const ok = user ? await compare(b.password ?? '', user.passwordHash) : false;
    if (!user || !ok) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return this.token(user);
  }
}