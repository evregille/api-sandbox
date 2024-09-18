import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'

export const authOptions = {
  providers: [
    // OAuth authentication providers...
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization:
        'https://accounts.google.com/o/oauth2/auth?response_type=code&hd=metronome.com'
    })
  ],
  // session: {
  //   strategy: 'jwt',
  //   maxAge: 1 * 24 * 60 * 60, // 1 day
  // },
};

export const handler = NextAuth(authOptions);
export { handler as GET, handler as POST }