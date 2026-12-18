import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { rankOrganisations } from '../matching/matching';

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

  async verify(id: number) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      include: { business: true },
    });
    if (!donation) {
      throw new NotFoundException('Donation not found');
    }
    if (donation.status !== 'AWAITING_CHECK') {
      throw new BadRequestException('Donation is not awaiting a safety check');
    }

    const orgs = await this.prisma.organisation.findMany({
      where: { verified: true },
    });
    const hoursLeft = Math.max(
      0,
      (donation.collectBy.getTime() - Date.now()) / 3600000,
    );
    const ranked = rankOrganisations(
      {
        portions: donation.portions,
        hoursToCollect: hoursLeft,
        latitude: donation.business.latitude,
        longitude: donation.business.longitude,
      },
      orgs,
    );

    if (ranked.length === 0) {
      return this.prisma.donation.update({
        where: { id },
        data: { status: 'UNMATCHED' },
        include: { offers: true },
      });
    }

    const top = ranked[0];
    await this.prisma.$transaction([
      this.prisma.offer.create({
        data: {
          donationId: id,
          organisationId: top.organisationId,
          score: top.score,
        },
      }),
      this.prisma.donation.update({
        where: { id },
        data: { status: 'OFFERED' },
      }),
    ]);

    return this.prisma.donation.findUnique({
      where: { id },
      include: { offers: true },
    });
  }

  async reject(id: number) {
    const donation = await this.prisma.donation.findUnique({ where: { id } });
    if (!donation) {
      throw new NotFoundException('Donation not found');
    }
    if (donation.status !== 'AWAITING_CHECK') {
      throw new BadRequestException('Donation is not awaiting a safety check');
    }
    return this.prisma.donation.update({
      where: { id },
      data: { status: 'REJECTED' },
    });
  }
}