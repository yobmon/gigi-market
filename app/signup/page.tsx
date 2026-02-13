"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { signUpform as SignUpForm } from "@/components/sign-up";
export default function SignUpPage() {
 
  return( <SignUpForm />);
}
