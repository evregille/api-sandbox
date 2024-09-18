import GoogleProvider from 'next-auth/providers/google';
import { AuthOptions } from 'next-auth';

const authOptions: AuthOptions = {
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

export default authOptions;