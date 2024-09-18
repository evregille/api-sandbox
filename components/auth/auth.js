import { signIn } from 'next-auth/react';
import Button from '../button/Button';

export default function SignIn () {
  return (
    <>
        <h2>Metronome API Sandbox</h2>
        <p>
            <Button onClickMethod={() => signIn('google')}>Sign in with Google</Button>
        </p>
    </>
  )
}