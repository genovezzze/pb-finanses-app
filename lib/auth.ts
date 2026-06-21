import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { UserRole } from '../types/types';

declare module 'next-auth' {
  interface User { role: UserRole; clientProfileId?: string | null; }
  interface Session { user: { id: string; name: string; email: string; role: UserRole; clientProfileId?: string | null } }
}
declare module 'next-auth/jwt' {
  interface JWT { id: string; role: UserRole; clientProfileId?: string | null; }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'E-pasts', type: 'email' },
        password: { label: 'Parole', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.userProfile.findUnique({
          where: { email: credentials.email },
        });
        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role as UserRole, clientProfileId: user.clientProfileId };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.role = (user as { role: UserRole }).role;
        token.clientProfileId = (user as { clientProfileId?: string | null }).clientProfileId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        name: token.name ?? '',
        email: token.email ?? '',
        role: token.role,
        clientProfileId: token.clientProfileId,
      };
      return session;
    },
  },
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
};
