import { PrismaClient } from "@prisma/client";

// Бүх controller нэг л PrismaClient-ийг хуваалцана
export const prisma = new PrismaClient();
