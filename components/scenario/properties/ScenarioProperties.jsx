'use client';

import { useState } from 'react';

import classes from './ScenarioProperties.module.css';
import ScenarioPropertiesNavBar from './ScenarioPropertiesNavBar';
import Button from '../../button/Button';
import { Input } from '../../form/form';
import { Message } from '../../messages/messages';
import CodeEditor from '../blocks/CodeEditor';
import { Label } from '../../form/form';

export default function ScenarioProperties ({ properties, setProperties, onClickAddBlock, onClickSaveScenario }) {
    const [actionResponse, setActionResponse ] = useState(undefined);

    const handlePropertiesVariablesChange = (updatedContent, previousContent, { contentErrors, patchResult }) => {
        setProperties({...properties, variables: updatedContent.text })
    }

    return (
        <div className={classes.properties}>
            <div className={`${classes.column} ${classes.col1}`}>
                <div className={classes.row}>            
                    <Input 
                        id={"title"}
                        label={"Scenario Title"}
                        selectedValue={ properties.title }
                        onChangeMethod={ (e) => setProperties( {...properties, title: e.target.value }) }
                    />    
                </div>
                <div className={classes.row}>   
                    <Input 
                        id={"apikey"}
                        label={"API Key (only sandbox should be used)"}
                        selectedValue={ properties.api_key }
                        onChangeMethod={ (e) => setProperties( {...properties, api_key: e.target.value }) }
                        type="password"
                    />
                </div>
                <div className={classes.row}>   
                    <Input 
                        id={"webhookViewerUrl"}
                        label={"Webhook Viewer URL"}
                        selectedValue={ properties.webhookViewerUrl }
                        onChangeMethod={ (e) => setProperties( {...properties, webhookViewerUrl: e.target.value }) }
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
                        <Button
                            onClickMethod={onClickAddBlock}
                        >
                            Add API Request
                        </Button> 
                    </p>
                </div>
            </div>
            <div className={`${classes.column} ${classes.col2}`}>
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
                        setActionResponse(await onClickSaveScenario())
                    }}
                ></ScenarioPropertiesNavBar>
            </div>
        </div>
    )
}