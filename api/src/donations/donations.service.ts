import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { rankOrganisations } from '../matching/matching';

export interface CreateDonationBody {
  description: string;
  portions: number;
  hoursToCollect: number;
    preparedAt?: string;
  storage?: string;
  allergens?: string;
}

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, body: CreateDonationBody) {
    const { description, portions, hoursToCollect } = body;

    if (
      typeof description !== 'string' ||
      !description.trim() ||
      !Number.isFinite(portions) ||
      portions <= 0 ||
      portions > 10000 ||
      !Number.isFinite(hoursToCollect) ||
      hoursToCollect <= 0 ||
      hoursToCollect > 48
    ) {
      throw new BadRequestException(
        'description, portions (1 to 10000) and hoursToCollect (up to 48) are required',
      );
    }

    const business = await this.prisma.business.findUnique({
      where: { userId },
    });
    if (!business) {
      throw new NotFoundException('No business profile for this account');
    }

        const preparedAt = body.preparedAt ? new Date(body.preparedAt) : null;
    if (preparedAt && !(preparedAt.getTime() <= Date.now())) {
      throw new BadRequestException('Preparation time must be a valid time in the past');
    }
    const clean = (text: unknown) =>
      typeof text === 'string' ? text.trim() || null : null;
    return this.prisma.donation.create({
      data: {
        businessId: business.id,
        description: description.trim(),
        portions,
                preparedAt,
        storage: clean(body.storage),
        allergens: clean(body.allergens),
        collectBy: new Date(Date.now() + hoursToCollect * 60 * 60 * 1000),
      },
    });
  }

    async findMine(userId: number) {
    const business = await this.prisma.business.findUnique({
      where: { userId },
    });
    if (!business) {
      throw new NotFoundException('No business profile for this account');
    }
    return this.prisma.donation.findMany({
      where: { businessId: business.id },
      orderBy: { id: 'desc' },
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
    if (donation.collectBy.getTime() <= Date.now()) {
      throw new BadRequestException(
        'Collection time has passed. Please reject this donation.',
      );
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