import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function PostLogin() {
  const rawHeaders = await headers();
  const headersObj = Object.fromEntries(rawHeaders.entries());
  const session = await auth.api.getSession({
    headers: headersObj,
  });

  if (!session) {
    redirect("/signin");
  }

  if (session.user.role?.toLowerCase() === "admin") {
    redirect("/admin/approval");
  }

  redirect("/dashboard/product");
}
