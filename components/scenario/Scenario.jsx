'use client'

import { useState, useEffect} from 'react'
import { fetchAPISpec, fetchScenario , metronomeApiRequest, saveScenario, metronomeBillableMetricGet, metronomeSendEvents} from '../../lib/utils';
import { calculateTimePickerDate } from '../../lib/helper';

import Block from './blocks/Block';
import ScenarioProperties from './properties/ScenarioProperties';
import WebhookView from './blocks/WebhookViewer';
import classes from './Scenario.module.css';
import Ingestor from './ingestor/Ingestor';

const emptyBlock = {
    apiSpec: undefined,
    response: undefined,
    requestBodyProperties:undefined, 
    requestParamsProperties:undefined,
    requestBody: "", 
    requestParams:"",
    method: "", 
    path: "",
    objectType: "",
    title: ""
}

const emptyIngestor= {
    title: "",
    billable_metric_id:"",
}

const emptyProperties = {
    api_key:"",
    title:"",
    webhookViewerUrl:""
}

export default function Scenario({ initScenario}){
    const [scenario , setScenario] = useState( initScenario || { properties: emptyProperties, blocks: [emptyBlock], ingestors:[]  } );
    const [apis, setApis] = useState(undefined);
    const [ api_type , setApiMode ] = useState('contracts')

    useEffect(() =>{
        (async () => {
            const response = await fetchAPISpec(api_type);
            if(!response.error) setApis(response)
        })()
    }, [ api_type ] )

    useEffect(() =>{
        (async () => {
            if(initScenario && initScenario.properties && initScenario.properties.title && initScenario.properties.title.length > 0){
                const response = await fetchScenario(initScenario.properties.title);
                if(!response.error) {
                    // Load scenario with saved API key if present
                    setScenario(response.scenario);
                }
            }
        })()
    }, [] )
    
    // Blocks Methods
    const sendApiRequest = async (blockIndex, nextPage) => {
        updateBlock({ ...scenario.blocks[blockIndex], response: undefined, }, blockIndex)
        const response = await metronomeApiRequest(scenario.blocks[blockIndex], scenario, nextPage)
        updateBlock({ ...scenario.blocks[blockIndex], response, }, blockIndex)
    }

    const deleteBlock = (e, idx) => {
        e.preventDefault();
        if(scenario.blocks.length > 1) {
            const blocks = scenario.blocks;
            blocks.splice(idx, 1);
            setScenario( {...scenario, blocks });
        }
    }
    const duplicateBlock = (e, idx) => {
        e.preventDefault();
        const blocks = scenario.blocks;
        blocks.splice(idx + 1, 0, blocks[idx]);
        setScenario({...scenario, blocks })
    }

    const updateBlock = (newBlockValue, idx) => {
        let blocks = [ ...scenario.blocks ];
        blocks[idx] = newBlockValue;
        setScenario({ ...scenario, blocks });   
    }

    // Scenarios Properties Methods 
    const onClickAddBlock = (e) => {
        e.preventDefault()
        setScenario( {...scenario, blocks: [...scenario.blocks, emptyBlock ] })
    }
    const onClickSaveScenario = async () => {
        return await saveScenario(scenario); 
    }
    const setProperties = (properties) => {
        setScenario({ ...scenario, properties })
    }

    // Ingestor Methods
    const onClickAddEventsIngestor = (e) => {
        e.preventDefault();
        setScenario( {...scenario, ingestors: [...scenario.ingestors, emptyIngestor ] })
    }
    const fetchBillableMetric = async(ingestorIndex) =>{
        updateIngestor({ ...scenario.ingestors[ingestorIndex], billable_metric: undefined, }, ingestorIndex)
        let response = await metronomeBillableMetricGet(scenario.ingestors[ingestorIndex].billable_metric_id, scenario.properties.api_key)
        if(response?.status === 200) {
            response.result.data.property_filters.forEach((el, i) => {
                if(el.in_values) response.result.data.property_filters[i] = { ...el, choice: ""}
                else  response.result.data.property_filters[i] = { ...el, choice: { min: 0, max: 1000, options: undefined} }
            })
        }
        updateIngestor({ ...scenario.ingestors[ingestorIndex], billable_metric: response, timestamp_end: calculateTimePickerDate(0), timestamp_start: calculateTimePickerDate(33) }, ingestorIndex)
    }

    const sendEvents = async(ingestorIndex) => {
        const response = await metronomeSendEvents(
            scenario.ingestors[ingestorIndex].count_events, 
            scenario.ingestors[ingestorIndex].billable_metric.result.data, 
            scenario.ingestors[ingestorIndex].customer_id, 
            scenario.properties.api_key,
            scenario.ingestors[ingestorIndex].timestamp_start,
            scenario.ingestors[ingestorIndex].timestamp_end,
        )
        updateIngestor( {...scenario.ingestors[ingestorIndex], response }, ingestorIndex );
    }

    const updateIngestor = (newIngestorValue, idx) => {
        let ingestors = [ ...scenario.ingestors ];
        ingestors[idx] = newIngestorValue;
        setScenario({ ...scenario, ingestors });   
    }
    const deleteIngestor = (e, idx) => {
        e.preventDefault();
        if(scenario.ingestors.length > 0) {
            const ingestors = scenario.ingestors;
            ingestors.splice(idx, 1);
            setScenario( {...scenario, ingestors });
        }
    }
    
    const onSelectApiType = (e) => {
        setApiMode(e.target.value)
    }
    return (
        <div className={classes.scenario}>
            <ScenarioProperties 
                properties={scenario.properties} 
                onSelectApiType = {onSelectApiType}
                api_type={api_type}
                onClickAddBlock={onClickAddBlock} 
                setProperties={setProperties}
                onClickSaveScenario={onClickSaveScenario}
                onClickAddEventsIngestor={onClickAddEventsIngestor}
            />
            {apis && scenario && <>
                {/* blocks */}
                <div className={classes.blocksContainer}>
                    {scenario.properties && scenario.properties.webhookViewerUrl && scenario.properties.webhookViewerUrl.length >0 && 
                        <WebhookView
                            webhookViewerUrl = {scenario.properties.webhookViewerUrl}
                        ></WebhookView> 
                    }
                    {scenario.blocks.map((block, idx) => {
                        return (
                            <Block 
                                emptyBlock={emptyBlock}
                                key={idx}
                                blockIndex = {idx} 
                                apiBlock={block} 
                                apis={apis}
                                sendApiRequest = {sendApiRequest}
                                deleteBlock={deleteBlock} 
                                updateBlock = {updateBlock} 
                                duplicateBlock = {duplicateBlock}  
                            />
                        )
                    })}
                    {scenario.ingestors && scenario.ingestors.length >0 && scenario.ingestors.map((ingestor, idx) => {
                        return (
                            <Ingestor
                                key={idx}
                                ingestor={ingestor}
                                fetchBillableMetric={fetchBillableMetric}
                                ingestorIndex= {idx}
                                updateIngestor ={updateIngestor}
                                sendEvents={sendEvents}
                                deleteIngestor={deleteIngestor}
                            />
                        )
                    })}
                </div>
            </>}
        </div>
    )
}