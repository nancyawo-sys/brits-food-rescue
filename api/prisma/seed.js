require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const orgs = [
  { email: 'kibera@brits.test', name: 'Kibera Community Kitchen', area: 'Kibera', lat: -1.3133, lng: 36.789, cap: 120, truck: true, ok: true },
  { email: 'mathare@brits.test', name: 'Mathare Hope Centre', area: 'Mathare', lat: -1.26, lng: 36.859, cap: 60, truck: false, ok: true },
  { email: 'eastleigh@brits.test', name: 'Eastleigh Feeding Programme', area: 'Eastleigh', lat: -1.275, lng: 36.846, cap: 200, truck: true, ok: true },
  { email: 'kawangware@brits.test', name: 'Kawangware Children’s Home', area: 'Kawangware', lat: -1.28, lng: 36.748, cap: 40, truck: false, ok: true },
  { email: 'embakasi@brits.test', name: 'Embakasi Youth Pantry', area: 'Embakasi', lat: -1.32, lng: 36.9, cap: 80, truck: true, ok: false },
];

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@brits.test' },
    update: {},
    create: { name: 'Sample Verifier', email: 'admin@brits.test', passwordHash, role: 'ADMIN' },
  });

  await prisma.user.upsert({
    where: { email: 'hotel@brits.test' },
    update: {},
    create: {
      name: 'Sample Hotel Kitchen',
      email: 'hotel@brits.test',
      passwordHash,
      role: 'BUSINESS',
      business: {
        create: { name: 'Sample Hotel Kitchen', address: 'Westlands, Nairobi', latitude: -1.2676, longitude: 36.8108 },
      },
    },
  });

  for (const o of orgs) {
    await prisma.user.upsert({
      where: { email: o.email },
      update: {},
      create: {
        name: o.name,
        email: o.email,
        passwordHash,
        role: 'ORGANISATION',
        organisation: {
          create: {
            name: o.name,
            address: o.area + ', Nairobi',
            latitude: o.lat,
            longitude: o.lng,
            capacityPortions: o.cap,
            hasTransport: o.truck,
            verified: o.ok,
          },
        },
      },
    });
  }

  console.log('Sample data added.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());