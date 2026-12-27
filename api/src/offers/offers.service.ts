import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { rankOrganisations } from '../matching/matching';

export interface AuthUser {
  sub: number;
  role: string;
}

@Injectable()
export class OffersService {
  constructor(private prisma: PrismaService) {}

  async findAll(user: AuthUser, organisationId?: number) {
    let where = {};
    if (user.role === 'ORGANISATION') {
      const org = await this.prisma.organisation.findUnique({
        where: { userId: user.sub },
      });
      if (!org) {
        throw new NotFoundException('Organisation not found');
      }
      where = { organisationId: org.id };
    } else if (organisationId) {
      where = { organisationId };
    }
    return this.prisma.offer.findMany({
      where,
      include: {
        donation: { include: { business: true } },
        organisation: true,
      },
      orderBy: { id: 'desc' },
    });
  }

  private async getOffer(
    id: number,
    expected: 'PENDING' | 'ACCEPTED',
    userId: number,
  ) {
    const offer = await this.prisma.offer.findUnique({
      where: { id },
      include: { organisation: true },
    });
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }
    if (offer.organisation.userId !== userId) {
      throw new ForbiddenException('This offer belongs to another organisation');
    }
    if (offer.status !== expected) {
      throw new BadRequestException(
        `Offer must be ${expected} but is ${offer.status}`,
      );
    }
    return offer;
  }

  private donationWithOffers(donationId: number) {
    return this.prisma.donation.findUnique({
      where: { id: donationId },
      include: { offers: true, collection: true },
    });
  }

  async accept(id: number, userId: number) {
    const offer = await this.getOffer(id, 'PENDING', userId);
        const food = await this.prisma.donation.findUnique({
      where: { id: offer.donationId },
    });
    if (food && food.collectBy.getTime() <= Date.now()) {
      throw new BadRequestException('Collection time has passed. This food can no longer be accepted.');
    }
    await this.prisma.$transaction([
      this.prisma.offer.update({ where: { id }, data: { status: 'ACCEPTED' } }),
      this.prisma.donation.update({
        where: { id: offer.donationId },
        data: { status: 'ACCEPTED' },
      }),
    ]);
    return this.donationWithOffers(offer.donationId);
  }

  async decline(id: number, userId: number) {
    const offer = await this.getOffer(id, 'PENDING', userId);
    const donation = await this.prisma.donation.findUnique({
      where: { id: offer.donationId },
      include: { business: true, offers: true },
    });
    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    const alreadyOffered = donation.offers.map((o) => o.organisationId);
    const orgs = await this.prisma.organisation.findMany({
      where: { verified: true, id: { notIn: alreadyOffered } },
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

    await this.prisma.$transaction(async (tx) => {
      await tx.offer.update({ where: { id }, data: { status: 'DECLINED' } });
           if (ranked.length === 0 || donation.collectBy.getTime() <= Date.now()) {
        await tx.donation.update({
          where: { id: donation.id },
          data: { status: 'UNMATCHED' },
        });
      } else {
        await tx.offer.create({
          data: {
            donationId: donation.id,
            organisationId: ranked[0].organisationId,
            score: ranked[0].score,
          },
        });
      }
    });
    return this.donationWithOffers(donation.id);
  }

  async collect(id: number, userId: number) {
    const offer = await this.getOffer(id, 'ACCEPTED', userId);
    const donation = await this.prisma.donation.findUnique({
      where: { id: offer.donationId },
    });
    if (!donation) {
      throw new NotFoundException('Donation not found');
    }
    await this.prisma.$transaction([
      this.prisma.collection.create({
        data: {
          donationId: donation.id,
          organisationId: offer.organisationId,
          portionsCollected: donation.portions,
        },
      }),
      this.prisma.donation.update({
        where: { id: donation.id },
        data: { status: 'COLLECTED' },
      }),
    ]);
    return this.donationWithOffers(donation.id);
  }
}