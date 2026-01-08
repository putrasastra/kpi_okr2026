import axios from "axios";
import { DateTime } from "luxon";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const isLocalhost = process.env.NODE_ENV === "development";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/open-api/v1/login`,
            {
              username: credentials?.username,
              password: credentials?.password,
            },
          );

          const { data } = response.data;

          if (data) {
            return {
              id: data.user?.id || "user-id",
              name: data.user?.name || credentials?.username,
              email: data.user?.email || "",
              role: data.user?.role || "user",
              accessToken: data.access_token,
              refreshToken: data.refresh_token,
              expiresIn: data.expires_in,
              expiresAt: data.expires_at,
            };
          }

          return null;
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.whitelistDomain = user.whitelistDomain;
        token.expiresIn = user.expiresIn;
        token.role = user.role;
        token.expiresAt = user.expiresAt;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.whitelistDomain = token.whitelistDomain;
      }

      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.expiresIn = token.expiresIn;
      session.expiresAt = token.expiresAt;

      // console.log("------ masuk session", session);
      if (isDateExpired(session.expiresAt!)) {
        console.log("------ masuk refresh token -------");

        const refreshed = await axios.post(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/open-api/v1/refresh_token`,
          {
            refresh_token: session.refreshToken,
          },
        );

        const { data } = refreshed.data;

        token.accessToken = data.access_token;
        token.refreshToken = data.refresh_token;
        token.expiresIn = data.expires_in;
        token.expiresAt = data.expires_at;

        session.accessToken = data.access_token;
        session.expiresIn = data.expires_in;
        session.expiresAt = data.expires_at;
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  cookies: {
    sessionToken: {
      name: isLocalhost
        ? "next-auth.session-token"
        : "__Secure-next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: isLocalhost ? "lax" : "none",
        secure: isLocalhost ? false : true,
        path: "/",
        domain: isLocalhost ? "localhost" : ".sastro.id",
      },
    },
  },
});

// Function to check if date is expired in Asia/Makassar timezone
const isDateExpired = (dateString: string) => {
  const makassarNow = DateTime.now().setZone("Asia/Makassar");
  const makassarDate = DateTime.fromISO(dateString).setZone("Asia/Makassar");
  return makassarDate < makassarNow;
};

export { handler as GET, handler as POST };
