import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin } from "better-auth/plugins/admin";
import { jwt } from "better-auth/plugins/jwt";
import { ac, roles } from "./auth-permissions";

const client = new MongoClient(process.env.DATABASE_URL as string);
const db = client.db("assignment_ten");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  appName: "Bechedaw.com",
  baseURL: process.env.BETTER_AUTH_URL,
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET,

  // Email/Password authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: null,
        input: false,
      },
      profileImage: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      isSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        input: true,
      },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (_user, context) => {
          if (context?.path !== "/sign-up/email") {
            return;
          }

          const body = context.body as { accountType?: unknown } | undefined;
          const accountType = body?.accountType;

          if (accountType === "seller") {
            return {
              data: {
                role: "seller",
                sellerStatus: "pending",
              },
            };
          }

          if (accountType === "user") {
            return {
              data: {
                role: "user",
                sellerStatus: null,
              },
            };
          }

          throw new APIError("BAD_REQUEST", {
            message: "Please choose a valid account type.",
          });
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const password = (ctx.body as { password?: unknown } | undefined)
        ?.password;

      if (
        typeof password === "string" &&
        (!/[a-z]/.test(password) || !/[A-Z]/.test(password))
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must contain at least one uppercase and one lowercase letter.",
        });
      }
    }),
  },

  plugins: [
    jwt(),

    admin({
      ac,
      roles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
  ],
});
