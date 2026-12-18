import { PrismaService } from '../prisma/prisma.service';
export declare class OffersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(organisationId?: number): import("@prisma/client").Prisma.PrismaPromise<({
        donation: {
            business: {
                id: number;
                name: string;
                userId: number;
                address: string;
                latitude: number;
                longitude: number;
            };
        } & {
            id: number;
            status: import("@prisma/client").$Enums.DonationStatus;
            businessId: number;
            description: string;
            portions: number;
            collectBy: Date;
            createdAt: Date;
        };
        organisation: {
            id: number;
            name: string;
            userId: number;
            address: string;
            latitude: number;
            longitude: number;
            capacityPortions: number;
            hasTransport: boolean;
            verified: boolean;
        };
    } & {
        id: number;
        donationId: number;
        organisationId: number;
        score: number;
        status: import("@prisma/client").$Enums.OfferStatus;
        sentAt: Date;
    })[]>;
    private getOffer;
    private donationWithOffers;
    accept(id: number): Promise<({
        offers: {
            id: number;
            donationId: number;
            organisationId: number;
            score: number;
            status: import("@prisma/client").$Enums.OfferStatus;
            sentAt: Date;
        }[];
        collection: {
            id: number;
            donationId: number;
            organisationId: number;
            portionsCollected: number;
            collectedAt: Date;
        } | null;
    } & {
        id: number;
        status: import("@prisma/client").$Enums.DonationStatus;
        businessId: number;
        description: string;
        portions: number;
        collectBy: Date;
        createdAt: Date;
    }) | null>;
    decline(id: number): Promise<({
        offers: {
            id: number;
            donationId: number;
            organisationId: number;
            score: number;
            status: import("@prisma/client").$Enums.OfferStatus;
            sentAt: Date;
        }[];
        collection: {
            id: number;
            donationId: number;
            organisationId: number;
            portionsCollected: number;
            collectedAt: Date;
        } | null;
    } & {
        id: number;
        status: import("@prisma/client").$Enums.DonationStatus;
        businessId: number;
        description: string;
        portions: number;
        collectBy: Date;
        createdAt: Date;
    }) | null>;
    collect(id: number): Promise<({
        offers: {
            id: number;
            donationId: number;
            organisationId: number;
            score: number;
            status: import("@prisma/client").$Enums.OfferStatus;
            sentAt: Date;
        }[];
        collection: {
            id: number;
            donationId: number;
            organisationId: number;
            portionsCollected: number;
            collectedAt: Date;
        } | null;
    } & {
        id: number;
        status: import("@prisma/client").$Enums.DonationStatus;
        businessId: number;
        description: string;
        portions: number;
        collectBy: Date;
        createdAt: Date;
    }) | null>;
}
