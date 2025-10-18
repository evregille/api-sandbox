'use client'
import Link from 'next/link';
import Image from 'next/image';

import logoImg from '../../assets/logo.png';
import classes from './Header.module.css';
import NavLink from './NavLink';

import { useSession, signIn, signOut } from 'next-auth/react';
import Button from '../button/Button';
import Icon from '../icon/Icon';
import Tooltip from '../tooltip/Tooltip';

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
                        <NavLink path='/scenarios' name='Saved Scenarios' />
                    </li>
                    <li>
                        <Tooltip tooltipText={"Help"}>
                            <Icon 
                                onClickMethod={() => {window.open("https://www.notion.so/teammetronome/Tool-Api-Sandbox-10a606305b6d80fcafb8cf3747498aa7", '_blank').focus();}} 
                                iconClassName={"fa fa-fw fa-question"} 
                            />
                        </Tooltip>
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