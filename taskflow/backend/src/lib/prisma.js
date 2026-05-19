// Prisma client singleton
// We create one instance and reuse it across the app to avoid too many DB connections
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

module.exports = prisma;
