"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OffersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const matching_1 = require("../matching/matching");
let OffersService = class OffersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(organisationId) {
        return this.prisma.offer.findMany({
            where: organisationId ? { organisationId } : {},
            include: {
                donation: { include: { business: true } },
                organisation: true,
            },
            orderBy: { id: 'desc' },
        });
    }
    async getOffer(id, expected) {
        const offer = await this.prisma.offer.findUnique({ where: { id } });
        if (!offer) {
            throw new common_1.NotFoundException('Offer not found');
        }
        if (offer.status !== expected) {
            throw new common_1.BadRequestException(`Offer must be ${expected} but is ${offer.status}`);
        }
        return offer;
    }
    donationWithOffers(donationId) {
        return this.prisma.donation.findUnique({
            where: { id: donationId },
            include: { offers: true, collection: true },
        });
    }
    async accept(id) {
        const offer = await this.getOffer(id, 'PENDING');
        await this.prisma.$transaction([
            this.prisma.offer.update({ where: { id }, data: { status: 'ACCEPTED' } }),
            this.prisma.donation.update({
                where: { id: offer.donationId },
                data: { status: 'ACCEPTED' },
            }),
        ]);
        return this.donationWithOffers(offer.donationId);
    }
    async decline(id) {
        const offer = await this.getOffer(id, 'PENDING');
        const donation = await this.prisma.donation.findUnique({
            where: { id: offer.donationId },
            include: { business: true, offers: true },
        });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
        }
        const alreadyOffered = donation.offers.map((o) => o.organisationId);
        const orgs = await this.prisma.organisation.findMany({
            where: { verified: true, id: { notIn: alreadyOffered } },
        });
        const hoursLeft = Math.max(0, (donation.collectBy.getTime() - Date.now()) / 3600000);
        const ranked = (0, matching_1.rankOrganisations)({
            portions: donation.portions,
            hoursToCollect: hoursLeft,
            latitude: donation.business.latitude,
            longitude: donation.business.longitude,
        }, orgs);
        await this.prisma.$transaction(async (tx) => {
            await tx.offer.update({ where: { id }, data: { status: 'DECLINED' } });
            if (ranked.length === 0) {
                await tx.donation.update({
                    where: { id: donation.id },
                    data: { status: 'UNMATCHED' },
                });
            }
            else {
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
    async collect(id) {
        const offer = await this.getOffer(id, 'ACCEPTED');
        const donation = await this.prisma.donation.findUnique({
            where: { id: offer.donationId },
        });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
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
};
exports.OffersService = OffersService;
exports.OffersService = OffersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OffersService);
//# sourceMappingURL=offers.service.js.map