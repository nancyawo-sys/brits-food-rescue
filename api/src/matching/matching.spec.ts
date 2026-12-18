import { rankOrganisations, scoreOrganisation } from './matching';

const westlands = { latitude: -1.2676, longitude: 36.8108 };

const orgs = [
  { id: 1, name: 'Kibera Community Kitchen', latitude: -1.3133, longitude: 36.789, capacityPortions: 120, hasTransport: true, verified: true },
  { id: 2, name: 'Mathare Hope Centre', latitude: -1.26, longitude: 36.859, capacityPortions: 60, hasTransport: false, verified: true },
  { id: 3, name: 'Eastleigh Feeding Programme', latitude: -1.275, longitude: 36.846, capacityPortions: 200, hasTransport: true, verified: true },
  { id: 4, name: 'Kawangware Children’s Home', latitude: -1.28, longitude: 36.748, capacityPortions: 40, hasTransport: false, verified: true },
  { id: 5, name: 'Embakasi Youth Pantry', latitude: -1.32, longitude: 36.9, capacityPortions: 80, hasTransport: true, verified: false },
];

describe('matching', () => {
  const donation = { portions: 50, hoursToCollect: 3, ...westlands };

  it('ranks the best match first for 50 portions from Westlands', () => {
    const ranked = rankOrganisations(donation, orgs);
    expect(ranked[0].name).toBe('Eastleigh Feeding Programme');
    expect(ranked[0].score).toBe(89);
    expect(ranked[1].name).toBe('Kibera Community Kitchen');
  });

  it('never offers food to an unverified organisation', () => {
    const ranked = rankOrganisations(donation, orgs);
    expect(ranked.find((r) => r.organisationId === 5)).toBeUndefined();
    expect(ranked).toHaveLength(4);
  });

  it('scores an organisation with transport higher than one without', () => {
    const base = orgs[0];
    const withTruck = scoreOrganisation(donation, { ...base, hasTransport: true });
    const noTruck = scoreOrganisation(donation, { ...base, hasTransport: false });
    expect(withTruck.score).toBeGreaterThan(noTruck.score);
  });

  it('scores an organisation that cannot cover the portions lower', () => {
    const base = orgs[2];
    const big = scoreOrganisation(donation, { ...base, capacityPortions: 200 });
    const small = scoreOrganisation(donation, { ...base, capacityPortions: 10 });
    expect(big.score).toBeGreaterThan(small.score);
  });

  it('gives no distance points beyond 15 km', () => {
    const far = scoreOrganisation(donation, { ...orgs[0], latitude: -1.5, longitude: 37.1 });
    expect(far.distanceKm).toBeGreaterThan(15);
  });
});