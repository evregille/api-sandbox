'use client'

import { useState , useEffect} from 'react';
import CodeEditor from './CodeEditor';
import classes from './Block.module.css';
import { WebhookViewerNavBar } from './BlockNavBar';

export default function WebhookVieww ( { webhookViewerUrl }){
    const [events, setEvents] = useState([])
  
    useEffect(() => {
      // fetch webhook events
      fetchEvents()
    }, [webhookViewerUrl])


    const fetchEvents = async () => {
        setEvents([]);
        try {
            new URL(webhookViewerUrl);
        } catch (e) {
            return ;  
        }
        try {
            const events = await (await fetch(webhookViewerUrl)).text();
            setEvents(JSON.parse(events.replaceAll('\'', '"')));
        } catch(e){
            return;
        }
    }

    return (
        <div className={`${classes.block}`}>
            <WebhookViewerNavBar refresh={fetchEvents}/> 
            <div className={classes.content}>
                { events && 
                    <div className={classes.row}>
                        <div className={classes.container}>
                            <CodeEditor
                                content={{ json: events }}
                                readOnly={ true }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                            />
                        </div>
                    </div>
                }
            </div>
        </div>
    );
}
