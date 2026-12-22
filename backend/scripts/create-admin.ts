import 'dotenv/config';
import { AdminRole, PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

async function createAdmin() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const displayName = process.env.ADMIN_BOOTSTRAP_NAME?.trim();
  if (!email || !password || !displayName) {
    throw new Error('Set ADMIN_BOOTSTRAP_EMAIL, ADMIN_BOOTSTRAP_PASSWORD and ADMIN_BOOTSTRAP_NAME in the environment.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_BOOTSTRAP_PASSWORD must contain at least 12 characters.');
  }

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) throw new Error('An administrator with this email already exists.');
    await prisma.adminUser.create({
      data: {
        email,
        passwordHash: await hash(password, 12),
        displayName,
        role: AdminRole.SUPER_ADMIN,
      },
    });
    console.log(`Created Super Admin account for ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

void createAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Admin creation failed.');
  process.exitCode = 1;
});
