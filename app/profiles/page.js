'use client'

import { useSession } from "next-auth/react"

export default function Profiles() {
    const { data: session } = useSession()
    if (!session) { return  }
    
    return (
        <main>
            <h1>Profiles</h1>
        </main>
    )
}