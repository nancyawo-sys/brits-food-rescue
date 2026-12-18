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

export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const r = Math.PI / 180;
  const dLat = (lat2 - lat1) * r;
  const dLon = (lon2 - lon1) * r;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function scoreOrganisation(
  donation: DonationInput,
  org: OrganisationInput,
): RankedOrganisation {
  const dist = distanceKm(
    donation.latitude,
    donation.longitude,
    org.latitude,
    org.longitude,
  );
  const urgent = donation.hoursToCollect <= 2;

  const distanceScore = Math.max(0, 1 - dist / 15);
  const capacityScore = Math.min(1, org.capacityPortions / donation.portions);
  const transportScore = org.hasTransport ? 1 : dist < 3 ? 0.7 : 0.2;
  const urgencyScore = urgent ? distanceScore : 0.5 + distanceScore / 2;

  const wDistance = urgent ? 0.45 : 0.35;
  const wCapacity = 0.3;
  const wTransport = 0.25;
  const wUrgency = 1 - wDistance - wCapacity - wTransport;

  const total =
    wDistance * distanceScore +
    wCapacity * capacityScore +
    wTransport * transportScore +
    wUrgency * urgencyScore;

  return {
    organisationId: org.id,
    name: org.name,
    distanceKm: Math.round(dist * 10) / 10,
    score: Math.round(100 * total),
  };
}

export function rankOrganisations(
  donation: DonationInput,
  orgs: OrganisationInput[],
): RankedOrganisation[] {
  return orgs
    .filter((o) => o.verified)
    .map((o) => scoreOrganisation(donation, o))
    .sort((a, b) => b.score - a.score);
}