'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import classes from './Header.module.css'

export default function NavLink({path, name}){
    const activePath = usePathname()
    return (
        <Link
            className={ activePath === path ? classes.active : undefined} 
            href={path}>
                {name}
        </Link>
    )
}