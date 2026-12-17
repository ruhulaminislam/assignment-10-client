export function getDashboardPath(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}
