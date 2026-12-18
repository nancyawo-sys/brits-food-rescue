import { PrismaService } from '../prisma/prisma.service';
export interface CreateDonationBody {
    businessId: number;
    description: string;
    portions: number;
    hoursToCollect: number;
}
export declare class DonationsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(body: CreateDonationBody): Promise<{
        description: string;
        portions: number;
        collectBy: Date;
        status: import("@prisma/client").$Enums.DonationStatus;
        createdAt: Date;
        id: number;
        businessId: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        business: {
            id: number;
            name: string;
            userId: number;
            address: string;
            latitude: number;
            longitude: number;
        };
        offers: {
            status: import("@prisma/client").$Enums.OfferStatus;
            id: number;
            donationId: number;
            organisationId: number;
            score: number;
            sentAt: Date;
        }[];
    } & {
        description: string;
        portions: number;
        collectBy: Date;
        status: import("@prisma/client").$Enums.DonationStatus;
        createdAt: Date;
        id: number;
        businessId: number;
    })[]>;
    verify(id: number): Promise<({
        offers: {
            status: import("@prisma/client").$Enums.OfferStatus;
            id: number;
            donationId: number;
            organisationId: number;
            score: number;
            sentAt: Date;
        }[];
    } & {
        description: string;
        portions: number;
        collectBy: Date;
        status: import("@prisma/client").$Enums.DonationStatus;
        createdAt: Date;
        id: number;
        businessId: number;
    }) | null>;
    reject(id: number): Promise<{
        description: string;
        portions: number;
        collectBy: Date;
        status: import("@prisma/client").$Enums.DonationStatus;
        createdAt: Date;
        id: number;
        businessId: number;
    }>;
}
