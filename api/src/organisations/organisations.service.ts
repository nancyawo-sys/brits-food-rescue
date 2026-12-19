import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganisationsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.organisation.findMany({ orderBy: { id: 'asc' } });
  }

  async verify(id: number) {
    const org = await this.prisma.organisation.findUnique({ where: { id } });
    if (!org) {
      throw new NotFoundException('Organisation not found');
    }
    return this.prisma.organisation.update({
      where: { id },
      data: { verified: true },
    });
  }
}