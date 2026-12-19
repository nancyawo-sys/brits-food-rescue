require('dotenv/config');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

prisma.organisation
  .count()
  .then((n) => {
    console.log('Database is awake. Organisations:', n);
    return prisma.$disconnect();
  })
  .catch(() => {
    console.log('Still asleep, run it again');
    process.exit(1);
  });