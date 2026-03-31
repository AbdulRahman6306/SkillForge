const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const count = await prisma.problem.count();
  console.log("Total problems in DB:", count);
}

check();
