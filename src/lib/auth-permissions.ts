import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
} from "better-auth/plugins/admin/access";

export const ac = createAccessControl(defaultStatements);

export const adminRole = ac.newRole({
  ...adminAc.statements,
});

export const userRole = ac.newRole({
  user: [],
  session: [],
});

export const sellerRole = ac.newRole({
  user: [],
  session: [],
});

export const roles = {
  admin: adminRole,
  user: userRole,
  seller: sellerRole,
};
