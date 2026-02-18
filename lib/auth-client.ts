import { createAuthClient } from "better-auth/react"

import { adminClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({

  baseURL: "https://gigi-market.vercel.app",
  plugins: [
    adminClient()
  ],
  emailAndPassword: {
    enabled: true,
  },

})
export const signIn = async () => {
  const data = await authClient.signIn.social({
    provider: "google",

    callbackURL: "/post-login",
  });
};