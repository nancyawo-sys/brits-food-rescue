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
exports.DonationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const matching_1 = require("../matching/matching");
let DonationsService = class DonationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(body) {
        const { businessId, description, portions, hoursToCollect } = body;
        if (!businessId || !description || !(portions > 0) || !(hoursToCollect > 0)) {
            throw new common_1.BadRequestException('businessId, description, portions and hoursToCollect are required');
        }
        const business = await this.prisma.business.findUnique({
            where: { id: businessId },
        });
        if (!business) {
            throw new common_1.NotFoundException('Business not found');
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
    async verify(id) {
        const donation = await this.prisma.donation.findUnique({
            where: { id },
            include: { business: true },
        });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
        }
        if (donation.status !== 'AWAITING_CHECK') {
            throw new common_1.BadRequestException('Donation is not awaiting a safety check');
        }
        const orgs = await this.prisma.organisation.findMany({
            where: { verified: true },
        });
        const hoursLeft = Math.max(0, (donation.collectBy.getTime() - Date.now()) / 3600000);
        const ranked = (0, matching_1.rankOrganisations)({
            portions: donation.portions,
            hoursToCollect: hoursLeft,
            latitude: donation.business.latitude,
            longitude: donation.business.longitude,
        }, orgs);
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
    async reject(id) {
        const donation = await this.prisma.donation.findUnique({ where: { id } });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
        }
        if (donation.status !== 'AWAITING_CHECK') {
            throw new common_1.BadRequestException('Donation is not awaiting a safety check');
        }
        return this.prisma.donation.update({
            where: { id },
            data: { status: 'REJECTED' },
        });
    }
};
exports.DonationsService = DonationsService;
exports.DonationsService = DonationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DonationsService);
//# sourceMappingURL=donations.service.js.map