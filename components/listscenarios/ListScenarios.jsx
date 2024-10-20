'use client'

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation'

import { deleteScenario, listScenarios } from '../../lib/utils';

import { Message } from "../messages/messages";
import Icon from "../icon/Icon";
// import Link from "next/link";

import classes from './ListScenarios.module.css'

export default function ListScenarios({}){
    const [scenarios, setScenarios] = useState(undefined);
    const [actionResponse, setActionResponse] = useState(undefined);
    const router = useRouter();

    useEffect( () => {
        (async () => {
            const response = await listScenarios();
            if(response.error) setActionResponse(actionResponse);
            else setScenarios(response.scenarios || [] )
        })()
    }, [])

    return(
        <div className={classes.container}>
            {actionResponse && actionResponse.error && actionResponse.message &&
                <Message type={'error'}>{actionResponse.message}</Message>
            }
            {scenarios && <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Last Modified Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                {scenarios.length >0 && scenarios.map((s, idx) => {
                    return (
                        <tr key={idx}>
                            <td>{s.Key}</td>
                            <td>{s.LastModified.toString()}</td>
                            <td>
                                <div>
                                    {/* <Link href={`/scenario/${s.Key}`}> */}
                                        <Icon onClickMethod = {() => { console.log('hello'); router.push(`/scenario/${s.Key}`)}} iconClassName={"fa fa-fw fa-eye"}/>
                                    {/* </Link> */}
                                    <Icon onClickMethod = {async () => { 
                                        const response = await deleteScenario(s.Key);
                                        if(response.error) setActionResponse(response);
                                        else {
                                            const newListScenarios = [... scenarios ]
                                            newListScenarios.splice(idx, 1)
                                            setScenarios(newListScenarios);
                                        }
                                    }} iconClassName={"fa fa-fw fa-trash"}/>
                                </div>
                            </td>
                        </tr>
                    )
                })}
            </tbody>
            </table>}
        </div>
    );
}