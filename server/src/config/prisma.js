import { PrismaClient } from '@prisma/client';

// Single shared Prisma client (maintains a MySQL connection pool)
export const prisma = new PrismaClient();
