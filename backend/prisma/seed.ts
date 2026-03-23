import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Hardcoded UUID — deterministic across all environments and seed runs.
// Route handlers import this constant via: import { DEFAULT_USER_ID } from '../../prisma/seed'
// The require.main guard ensures this module can be safely imported without running the seed.
export const DEFAULT_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEFAULT_USER_EMAIL = "default@todo-app.local";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });
  const user = await prisma.user.upsert({
    where: { email: DEFAULT_USER_EMAIL },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      email: DEFAULT_USER_EMAIL,
    },
  });
  console.log(`Default user seeded: ${user.id}`);
  await prisma.$disconnect();
}

// Guard: only run when this file is executed directly (not when imported as a module).
// Works with tsx and compiled CommonJS (tsconfig "module": "commonjs").
if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
