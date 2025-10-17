'use client'
import Link from 'next/link';
import Image from 'next/image';

import logoImg from '../../assets/logo.png';
import classes from './Header.module.css';
import NavLink from './NavLink';

import { useSession, signIn, signOut } from 'next-auth/react';
import Button from '../button/Button';

export default function Header(){
    const { data: session } = useSession()
    return (
        <header className={classes.header}>
            <Link className={classes.logo} href="/scenario">
                <Image 
                    src={logoImg} 
                    alt="Metronome"
                    priority
                />
                Metronome API Sandbox
            </Link>
            <nav className={classes.nav}>
                <ul>
                    <li>
                        <NavLink path='/scenario' name='New Scenario' />
                    </li>
                    <li>
                        <NavLink path='/scenarios' name='Scenarios' />
                    </li>
                    <li>
                        <Button onClickMethod={() => {
                            if(session) signOut()
                            else  signIn('google')
                        }}>{session ? 'Sign-out':'Sign-in'}</Button>
                    </li>
                </ul>
            </nav>
        </header>
    )
}