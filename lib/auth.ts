import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma"

export const auth = betterAuth({
   baseURL: process.env.BETTER_AUTH_URL, 
  database: prismaAdapter(prisma, {
    provider: "postgresql", // your database provider
  }),

  emailAndPassword: {
    enabled: true,
  },
    socialProviders: {
        google: { 
          
          prompt: "select_account",
            clientId: process.env.client_id as string, 
            clientSecret: process.env.client_secret as string, 
        }, 
    },
});
