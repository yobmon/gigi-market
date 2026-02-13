import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma"

// Create an instance of PrismaClient (NOT the class)


export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // your database provider
  }),

  emailAndPassword: {
    enabled: true,
  },
});
