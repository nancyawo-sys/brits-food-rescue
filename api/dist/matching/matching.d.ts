export interface DonationInput {
    portions: number;
    hoursToCollect: number;
    latitude: number;
    longitude: number;
}
export interface OrganisationInput {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    capacityPortions: number;
    hasTransport: boolean;
    verified: boolean;
}
export interface RankedOrganisation {
    organisationId: number;
    name: string;
    distanceKm: number;
    score: number;
}
export declare function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number;
export declare function scoreOrganisation(donation: DonationInput, org: OrganisationInput): RankedOrganisation;
export declare function rankOrganisations(donation: DonationInput, orgs: OrganisationInput[]): RankedOrganisation[];
