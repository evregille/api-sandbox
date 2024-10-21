'use client'

import { useState, useEffect} from 'react'
import { fetchAPISpec, fetchScenario , metronomeApiRequest, saveScenario } from '../../lib/utils';

import Block from './blocks/Block';
import ScenarioProperties from './properties/ScenarioProperties';
import WebhookView from './blocks/WebhookViewer';
import classes from './Scenario.module.css';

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

const emptyProperties = {
    api_key:"",
    title:"",
    webhookViewerUrl:""
}

export default function Scenario({ initScenario}){
    const [scenario , setScenario] = useState( initScenario || { properties: emptyProperties, blocks: [emptyBlock] } );
    const [apis, setApis] = useState(undefined);

    useEffect(() =>{
        (async () => {
            const response = await fetchAPISpec();
            if(!response.error) setApis(response)
        })()
    }, [] )

    useEffect(() =>{
        (async () => {
            if(initScenario && initScenario.properties && initScenario.properties.title && initScenario.properties.title.length > 0){
                const response = await fetchScenario(initScenario.properties.title);
                if(!response.error) setScenario(response.scenario)
            }
        })()
    }, [] )
    
    /* Scenarios Properties Methods */
    const onClickAddBlock = (e) => {
        e.preventDefault()
        setScenario( {...scenario, blocks: [...scenario.blocks, emptyBlock ] })
    }

    const setProperties = (properties) => {
        setScenario({ ...scenario, properties })
    }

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

    const onClickSaveScenario = async () => {
        const { title } = scenario.properties;
        if(title && title.length > 0)
            return await saveScenario(scenario);  
        else return {error: true, message: "Please provide a title to your scenario."}
    }
    
    return (
        <div className={classes.scenario}>
            <ScenarioProperties 
                properties={scenario.properties} 
                onClickAddBlock={onClickAddBlock} 
                setProperties={setProperties}
                onClickSaveScenario={onClickSaveScenario}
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
                </div>
            </>}
        </div>
    )
}