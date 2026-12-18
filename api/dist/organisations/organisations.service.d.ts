import { PrismaService } from '../prisma/prisma.service';
export declare class OrganisationsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: number;
        userId: number;
        name: string;
        address: string;
        latitude: number;
        longitude: number;
        capacityPortions: number;
        hasTransport: boolean;
        verified: boolean;
    }[]>;
}
