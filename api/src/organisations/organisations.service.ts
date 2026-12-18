import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganisationsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.organisation.findMany({ orderBy: { id: 'asc' } });
  }
}