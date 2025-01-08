'use client';

import { useState } from 'react';

import classes from './ScenarioProperties.module.css';
import ScenarioPropertiesNavBar from './ScenarioPropertiesNavBar';
import Button from '../../button/Button';
import { Input } from '../../form/form';
import { Message } from '../../messages/messages';
import CodeEditor from '../blocks/CodeEditor';
import { Label } from '../../form/form';
import { Select } from '../../form/form';

export default function ScenarioProperties ({ 
    properties, 
    setProperties, 
    onSelectApiType,
    api_type,
    onClickAddBlock, 
    onClickSaveScenario, 
    onClickAddEventsIngestor
}) {
    const [actionResponse, setActionResponse ] = useState(undefined);

    const handlePropertiesVariablesChange = (updatedContent, previousContent, { contentErrors, patchResult }) => {
        setProperties({...properties, variables: updatedContent.text })
    }

    const handlePropertiesChange = (e) => {
        setProperties( {...properties, [e.target.id]: e.target.value });
    }
    
    return (
        <div className={classes.properties}>
            <div className={`${classes.column} ${classes.col1}`}>
                <div className={classes.row}>            
                    <Input 
                        id={"title"}
                        label={"Scenario Title"}
                        selectedValue={ properties.title }
                        onChangeMethod={ handlePropertiesChange }
                    />    
                </div>
                <div className={classes.row}>   
                    <Input 
                        id={"api_key"}
                        label={"API Key (only sandbox should be used)"}
                        selectedValue={ properties.api_key }
                        onChangeMethod={ handlePropertiesChange }
                        type="password"
                    />
                </div>
                <div className={classes.row}>   
                    <Input 
                        id={"webhookViewerUrl"}
                        label={"Webhook Viewer URL"}
                        selectedValue={ properties.webhookViewerUrl }
                        onChangeMethod={ handlePropertiesChange }
                    />
                </div>
                <div className={classes.row}>   
                    {actionResponse && actionResponse.message && 
                        <Message type={actionResponse.error ? 'error' : 'success'}>
                            {actionResponse.message}
                        </Message>
                    }
                </div>
                <div className={classes.row}>
                    <p className={classes.cta}>
                        <span><Button
                            onClickMethod={onClickAddBlock}
                        >
                            + API Block
                        </Button></span>
                        <span className={classes.buttons}><Button
                            onClickMethod={onClickAddEventsIngestor}
                        >
                            + Events Ingestor
                        </Button> </span>
                    </p>
                </div>
            </div>
            <div className={`${classes.column} ${classes.col2}`}>
                <div className={classes.row}>
                    <Select 
                        label="Contracts or Plans API" 
                        selectedValue={api_type} 
                        onChangeMethod={onSelectApiType}
                        options={["contracts","plans"]}
                        id={"api_type"}
                    />
                </div>
                <div className={classes.row}>
                    <Label>Scenario Variables</Label>
                </div>
                <div className={classes.row}>
                    <CodeEditor
                        content={{ text: properties.variables || "{}" }}
                        readOnly={ false }
                        mode = { 'text' }
                        indentation = {2}
                        mainMenuBar = { false }
                        navigationBar = { false }
                        onChange = {handlePropertiesVariablesChange}
                    />
                </div> 
            </div>
            <div className={`${classes.column} ${classes.col3}`}>
                <ScenarioPropertiesNavBar 
                    onClickSaveScenario={ async () => {
                        setActionResponse(undefined);
                        const response = await onClickSaveScenario();
                        setActionResponse(response)
                    }}
                ></ScenarioPropertiesNavBar>
            </div>
        </div>
    )
}