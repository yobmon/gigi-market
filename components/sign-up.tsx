"use client";
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

import { signIn } from "@/lib/auth-client"

import { useRouter } from "next/navigation";



export function signUpform({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,

    });
    if (data) {
      router.push('/dashboard/product')
    }
    if (error) {
      setErrorMsg(error.message || "An error occurred during signup");
      console.error(error);
    }
  }
  return (
    <div
      className={cn(
        "w-full min-h-screen flex items-center justify-center p-6 bg-transparent",
        className
      )}
      {...props}
    >
      <Card className="w-full max-w-md sm:max-w-lg">
        <CardHeader>
          <CardTitle>signUp to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMsg && (
            <div className="mb-4 p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">name</FieldLabel>
                <Input
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setName(e.target.value)
                  }
                  id="name"
                  type="text"
                  placeholder="enter your name"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEmail(e.target.value)
                  }
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password"
                  >Password</FieldLabel>

                </div>
                <Input
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPassword(e.target.value)
                  }



                  id="password" type="password" required />
              </Field>
              <Field>
                <div className="flex flex-row sm:flex-row sm:items-center gap-2">
                  <Button className="w-full sm:w-auto" type="submit">signUp</Button>
                  <Button className="w-full sm:w-auto" variant="outline" type="button" onClick={() => signIn()}>
                    signUp with Google
                  </Button>
                </div>
                <FieldDescription className="text-center">
                  do you have an account? <a href="/login">Sign in</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
