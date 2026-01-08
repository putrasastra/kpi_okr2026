import "next-auth";
import { DefaultSession, DefaultUser } from "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    expiresIn?: number;
    expiresAt?: string;
    user: {
      id?: string;
      role?: string;
      whitelistDomain?: string[];
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id?: string;
    role?: string;
    whitelistDomain?: string[];
    accessToken?: string;
    refreshToken?: string;
    expiresIn?: number;
    expiresAt?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    whitelistDomain?: string[];
    accessToken?: string;
    refreshToken?: string;
    expiresIn?: number;
    expiresAt?: string;
  }
}
