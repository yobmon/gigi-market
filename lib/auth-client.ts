import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
    
    baseURL: "http://localhost:3000",
    
emailAndPassword: { 
    enabled: true, 
  }, 
   
})
export const signIn = async () => {
  const data = await authClient.signIn.social({
    provider: "google",
    
      callbackURL: "/dashboard/product",
  });
};