'use client'

import { useState, useMemo } from 'react';
import CodeEditor from '../blocks/CodeEditor';
import Button from '../../button/Button';
import {Select , Label, Input, DatePicker } from  '../../form/form';

import classes from './Ingestor.module.css';
import { IngestorNavBar } from '../blocks/BlockNavBar';
import { calculateTimePickerDate } from '../../../lib/helper';

export default function Ingestor ( { ingestor, updateIngestor, ingestorIndex, fetchBillableMetric, sendEvents, deleteIngestor }){
    const [ isEventsVisible, setIsEventsVisible ] = useState(false);

    const handleFetchBillableMetric = async (e) =>{
        await fetchBillableMetric(ingestorIndex);
    }

    const handleUpdateInjector = (e) => {
        updateIngestor({...ingestor, [e.target.id]: e.target.value}, ingestorIndex)
    }
    
    const handleSendEvents = () => {
        if(!ingestor.count_events ||  ingestor.count_events === 0 || ingestor.count_events > 100 || !Number.isInteger(ingestor.count_events)) 
            updateIngestor({...ingestor, response: { error: true, message:"Enter a valid count of events (integer, > 0, <= 100)"}}, ingestorIndex) 
        if(!ingestor.customer_id || ingestor.customer_id === "")
            updateIngestor({...ingestor, response: { error: true, message:"Customer ID is required"}}, ingestorIndex) 
        else sendEvents(ingestorIndex);
    }

    const handleResetResponse = () => {
        updateIngestor({
            ...ingestor,
            response: undefined
        }, ingestorIndex)
    }

    const handleShowEventsClick = () => {
        setIsEventsVisible(!isEventsVisible);
    }

    const billable_metric = (ingestor.billable_metric && ingestor.billable_metric?.status === 200 ) ? ingestor.billable_metric.result.data : undefined;

    // Determine success/error state for border styling - memoized to prevent recalculation on other state changes
    // Response structure can be:
    // - { response: { status: ..., result: ... }, events: ... } (success from API)
    // - { error: true, message: ... } (validation error)
    // - { error: true, errorMessage: ... } (API error)
    const responseStatus = useMemo(() => {
        if (!ingestor.response) return '';
        
        const hasError = ingestor.response?.error === true;
        const nestedResponse = ingestor.response?.response;
        const status = nestedResponse?.status;
        const nestedError = nestedResponse?.error;
        
        return !hasError && !nestedError && status && status < 400 
            ? classes.success 
            : (hasError || nestedError || (status && status >= 400)) 
            ? classes.error 
            : '';
    }, [ingestor.response]);

    return (
        <div className={`${classes.ingestor} ${responseStatus}`}>
            <IngestorNavBar ingestorIndex={ingestorIndex} deleteIngestor={deleteIngestor}/>
            <div className={classes.content}>
                <div className={classes.row}>
                    <Input 
                        label={"Notes"} 
                        selectedValue={ingestor.title} 
                        onChangeMethod={handleUpdateInjector} 
                        id="title"
                        countRows = {3}
                    />
                </div>
                <div className={classes.row}>
                    <Input 
                        id={"billable_metric_id"}
                        label={"Billable Metric ID"}
                        selectedValue={ingestor.billable_metric_id}
                        onChangeMethod={handleUpdateInjector}
                    />
                </div>
            </div>
            <div className={classes.actions}>
                <Button onClickMethod={handleFetchBillableMetric}>Retrieve Billable Metric Properties</Button>
            </div>
            <div>
            { (ingestor?.billable_metric?.status && ingestor.billable_metric.status != 200) || (ingestor.billable_metric?.error === true) && 
                <span className={classes.textError}>
                    {`ERROR Fetching your billable metric: ${JSON.stringify(ingestor.billable_metric)}`}
                </span>
            }
            </div>
            {billable_metric && <>
                <div className={classes.row}>
                    {billable_metric.name}
                </div>
                {
                    billable_metric.property_filters.map((p, idx) => {
                        return(
                            <div key={idx}>
                                {p.in_values && p.in_values.length > 0 ? 
                                    <div className={classes.row}>
                                        <Select 
                                            id={p.name}
                                            label={p.name}
                                            selectedValue={p.choice}
                                            options={p.in_values}
                                            onChangeMethod={(e) => {
                                                const newIngestor = {...ingestor, }
                                                newIngestor.billable_metric.result.data.property_filters[idx].choice = e.target.value
                                                updateIngestor(newIngestor, ingestorIndex)}
                                            }
                                        />
                                    </div>
                                : <>
                                    <div className={classes.row}>
                                        <Label>{p.name}</Label>
                                    </div>
                                  
                                    <div className={`${classes.row} ${classes.properties}`}>
                                        <span className={classes.list}>
                                            <Input
                                                label="list of values"
                                                labelSize="small"
                                                selectedValue={p.choice.list} 
                                                id={`list.${idx}`}
                                                onChangeMethod={(e) => {
                                                    const newIngestor = {...ingestor, }
                                                    newIngestor.billable_metric.result.data.property_filters[idx].choice.list = e.target.value
                                                    updateIngestor(newIngestor, ingestorIndex)}
                                                }
                                            /></span> 
                                        <span className={classes.separator}>OR</span>
                                        <Input 
                                            label="min"
                                            labelSize="small"
                                            selectedValue={p.choice.min}
                                            id={`min.${idx}`}
                                            onChangeMethod={(e) => {
                                                const newIngestor = {...ingestor, }
                                                newIngestor.billable_metric.result.data.property_filters[idx].choice.min = Number(e.target.value)
                                                updateIngestor(newIngestor, ingestorIndex)}
                                            }
                                            type="number"
                                        />
                                        <Input 
                                            label="max"
                                            labelSize="small"
                                            selectedValue={p.choice.max}  
                                            id={`max.${idx}`}
                                            onChangeMethod={(e) => {
                                                const newIngestor = {...ingestor, }
                                                newIngestor.billable_metric.result.data.property_filters[idx].choice.max = Number(e.target.value)
                                                updateIngestor(newIngestor, ingestorIndex)}
                                            }
                                            type="number"
                                        />
                                    </div>
                                </>}
                            </div>
                        )
                    })
                }
                <div className={classes.row}>
                    <DatePicker 
                        id={"timestamp_start"}
                        label={"Start"}
                        selectedValue={ingestor.timestamp_start}
                        onChangeMethod={e => updateIngestor({...ingestor, timestamp_start: e.target.value }, ingestorIndex)}
                        min={calculateTimePickerDate(33)}
                        max={calculateTimePickerDate(0)}
                    />
                    <DatePicker 
                        id={"timestamp_end"}
                        label={"End"}
                        selectedValue={ingestor.timestamp_end}
                        onChangeMethod={e => updateIngestor({...ingestor, timestamp_end: e.target.value }, ingestorIndex)}
                        min={calculateTimePickerDate(33)}
                        max={calculateTimePickerDate(0)}
                    />
                </div>
                <div className={classes.row}>
                    <Input 
                        id={"count_events"}
                        label={"How many events to send"}
                        selectedValue={ingestor.count_events}
                        onChangeMethod={e => updateIngestor({...ingestor, count_events: Number(e.target.value)}, ingestorIndex)}
                        type="number"
                    />
                </div>
                <div className={classes.row}>
                    <Input 
                        id={"customer_id"}
                        label={"Customer ID"}
                        selectedValue={ingestor.customer_id}
                        onChangeMethod={handleUpdateInjector}
                        type="text"
                    />
                </div>
                <div className={classes.actions}>
                    <Button onClickMethod={handleSendEvents}>SEND EVENTS</Button>
                </div>
                <div className={classes.row}>
                    { ingestor.response && Object.keys(ingestor.response).length > 0 &&
                        <div className={classes.container}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <Label>API Response</Label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <button 
                                        onClick={handleResetResponse} 
                                        style={{ 
                                            padding: '0.25rem 0.5rem', 
                                            fontSize: '0.75rem', 
                                            background: 'transparent', 
                                            border: '1px solid var(--border-secondary)', 
                                            borderRadius: 'var(--radius-sm)', 
                                            color: 'var(--text-secondary)', 
                                            cursor: 'pointer',
                                            transition: 'all var(--transition-fast)'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.background = 'var(--bg-tertiary)';
                                            e.target.style.color = 'var(--text-primary)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.background = 'transparent';
                                            e.target.style.color = 'var(--text-secondary)';
                                        }}
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>
                            <CodeEditor
                                content={{ json: ingestor.response.response || ingestor.response }}
                                readOnly={ true }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                            />
                        </div>}
                </div>
                { ingestor.response && ingestor.response.events && Array.isArray(ingestor.response.events) && ingestor.response.events.length > 0 &&
                <div className={classes.row} style={{ marginTop: '1rem' }}>
                    <div className={classes.container}>
                        <Label>Events Sent <a className={classes.blockLink} onClick={(e) => { e.preventDefault(); handleShowEventsClick(); }}>{ isEventsVisible ? '(HIDE)' : '(SHOW)' }</a></Label>
                        { isEventsVisible &&
                            <CodeEditor
                                content={{ json: ingestor.response.events }}
                                readOnly={ true }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                            />
                        }
                    </div>
                </div>}
                </>
            }
        </div>
    );
}
