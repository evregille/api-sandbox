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

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return(
        <div className={classes.container}>
            {actionResponse && actionResponse.error && actionResponse.message && (
                <Message type={'error'}>{actionResponse.message}</Message>
            )}
            
            {scenarios && scenarios.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Last Modified</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {scenarios.map((s, idx) => {
                            return (
                                <tr key={idx}>
                                    <td>{s.Key}</td>
                                    <td>{formatDate(s.LastModified)}</td>
                                    <td>
                                        <div>
                                            <Icon 
                                                onClickMethod={() => { router.push(`/scenario/${s.Key}`)}} 
                                                iconClassName={"fa fa-fw fa-eye"}
                                                iconSize="small"
                                            />
                                            <Icon 
                                                onClickMethod={async () => { 
                                                    const response = await deleteScenario(s.Key);
                                                    if(response.error) setActionResponse(response);
                                                    else {
                                                        const newListScenarios = [...scenarios];
                                                        newListScenarios.splice(idx, 1);
                                                        setScenarios(newListScenarios);
                                                    }
                                                }} 
                                                iconClassName={"fa fa-fw fa-trash"}
                                                iconSize="small"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            ) : scenarios && scenarios.length === 0 ? (
                <div className={classes.emptyState}>
                    <h3>No scenarios found</h3>
                    <p>Create your first scenario to get started with API testing.</p>
                </div>
            ) : (
                <div className={classes.emptyState}>
                    <h3>Loading scenarios...</h3>
                    <p>Please wait while we fetch your saved scenarios.</p>
                </div>
            )}
        </div>
    );
}