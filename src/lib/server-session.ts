import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-server";

export async function getServerSession() {
  return getSession(await headers());
}

export async function requireServerSession() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  return session;
}
