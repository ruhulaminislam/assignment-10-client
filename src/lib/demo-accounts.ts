export type DemoAccountRole = "seller" | "buyer" | "admin";

export interface DemoAccount {
  id: DemoAccountRole;
  label: string;
  roleBadge: string;
  description: string;
  email: string;
  password: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    id: "seller",
    label: "Demo Seller",
    roleBadge: "Seller",
    description: "Manage listings, track sales, and view seller analytics.",
    email: "ruhulaminislam575@gmail.com",
    password: "ruhulaminA",
  },
  {
    id: "buyer",
    label: "Demo Buyer",
    roleBadge: "Buyer",
    description: "Track orders, manage wishlist, and review purchases.",
    email: "jssujon42768@gmail.com",
    password: "ruhulaminA",
  },
  {
    id: "admin",
    label: "Demo Admin",
    roleBadge: "Admin",
    description: "Review approvals, moderate listings, and view platform stats.",
    email: "abmdruhulamin@gmail.com",
    password: "ruhulaminA",
  },
] as const;
