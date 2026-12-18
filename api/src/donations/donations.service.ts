import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateDonationBody {
  businessId: number;
  description: string;
  portions: number;
  hoursToCollect: number;
}

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async create(body: CreateDonationBody) {
    const { businessId, description, portions, hoursToCollect } = body;

    if (!businessId || !description || !(portions > 0) || !(hoursToCollect > 0)) {
      throw new BadRequestException(
        'businessId, description, portions and hoursToCollect are required',
      );
    }

    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return this.prisma.donation.create({
      data: {
        businessId,
        description,
        portions,
        collectBy: new Date(Date.now() + hoursToCollect * 60 * 60 * 1000),
      },
    });
  }

  findAll() {
    return this.prisma.donation.findMany({
      include: { business: true, offers: true },
      orderBy: { id: 'desc' },
    });
  }
}