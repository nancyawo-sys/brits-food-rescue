import { OrganisationsService } from './organisations.service';
export declare class OrganisationsController {
    private organisations;
    constructor(organisations: OrganisationsService);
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
