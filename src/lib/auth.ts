import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bs_admin";
export const DEMO_PASSWORD = process.env.ADMIN_PASSWORD ?? "studio123";

export async function isAdmin() {
  const jar = await cookies();
  return jar.get(ADMIN_COOKIE)?.value === "1";
}

export async function requireAdmin() {
  if (!(await isAdmin())) {
    throw new Error("UNAUTHORIZED");
  }
}
