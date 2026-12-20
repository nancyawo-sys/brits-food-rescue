require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const password = process.env.ADMIN_NEW_PASSWORD;

if (!password || password.length < 12) {
  console.log('Set ADMIN_NEW_PASSWORD first (at least 12 characters).');
  process.exit(1);
}

bcrypt
  .hash(password, 10)
  .then((passwordHash) =>
    prisma.user.update({
      where: { email: 'admin@brits.test' },
      data: { passwordHash },
    }),
  )
  .then(() => {
    console.log('Admin password changed.');
    return prisma.$disconnect();
  })
  .catch((e) => {
    console.log('Failed:', e.message);
    process.exit(1);
  });