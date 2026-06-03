import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD = "Admin@12345";

async function main() {
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      name: "System Administrator Account",
      email: "admin@storesphere.com",
      password: passwordHash,
      address: "100 Admin Plaza, Suite 500, New York, NY 10001, United States of America",
      role: "ADMIN",
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      name: "Jonathan Mitchell Store Owner",
      email: "owner1@storesphere.com",
      password: passwordHash,
      address: "250 Commerce Street, Austin, TX 78701, United States",
      role: "STORE_OWNER",
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: "Sarah Elizabeth Thompson Owner",
      email: "owner2@storesphere.com",
      password: passwordHash,
      address: "88 Market Lane, San Francisco, CA 94102, USA",
      role: "STORE_OWNER",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      name: "Michael Anderson Regular User",
      email: "user@storesphere.com",
      password: passwordHash,
      address: "42 Oak Avenue, Chicago, IL 60601, United States",
      role: "USER",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Emily Catherine Johnson Member",
      email: "user2@storesphere.com",
      password: passwordHash,
      address: "15 Pine Road, Seattle, WA 98101, United States",
      role: "USER",
    },
  });

  const store1 = await prisma.store.create({
    data: {
      name: "Urban Essentials Marketplace Store",
      email: "urban@storesphere.com",
      address: "1200 Main Street, Downtown District, Austin, TX 78701",
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.create({
    data: {
      name: "Pacific Coast Organic Grocers",
      email: "pacific@storesphere.com",
      address: "500 Embarcadero Way, San Francisco, CA 94111",
      ownerId: owner2.id,
    },
  });

  const store3 = await prisma.store.create({
    data: {
      name: "Tech Haven Electronics Superstore",
      email: "techhaven@storesphere.com",
      address: "77 Innovation Blvd, Austin, TX 78759",
      ownerId: owner1.id,
    },
  });

  await prisma.rating.createMany({
    data: [
      { userId: user1.id, storeId: store1.id, rating: 5 },
      { userId: user2.id, storeId: store1.id, rating: 4 },
      { userId: user1.id, storeId: store2.id, rating: 3 },
      { userId: user2.id, storeId: store2.id, rating: 5 },
      { userId: user1.id, storeId: store3.id, rating: 4 },
    ],
  });

  console.log("Seed completed successfully");
  console.log("\nTest credentials (password for all):", PASSWORD);
  console.log("  Admin:       admin@storesphere.com");
  console.log("  Store Owner: owner1@storesphere.com");
  console.log("  User:        user@storesphere.com");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
