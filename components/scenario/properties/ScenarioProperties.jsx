'use client';

import { useState } from 'react';

import classes from './ScenarioProperties.module.css';
import ScenarioPropertiesNavBar from './ScenarioPropertiesNavBar';
import Button from '../../button/Button';
import { Input } from '../../form/form';
import { Message } from '../../messages/messages';

export default function ScenarioProperties ({ properties, setProperties, onClickAddBlock, onClickSaveScenario }) {
    const [actionResponse, setActionResponse ] = useState(undefined);
    console.log(actionResponse)
    return (
        <div className={classes.properties}>
            <div className={classes.row}>             
                <ScenarioPropertiesNavBar 
                    onClickSaveScenario={ async () => {
                        setActionResponse(undefined);
                        const respo = await onClickSaveScenario()
                        console.log(respo)
                        setActionResponse(respo)
                    }}
                >
                    <Input 
                        id={"title"}
                        label={"Scenario Title"}
                        selectedValue={ properties.title }
                        onChangeMethod={ (e) => setProperties( {...properties, title: e.target.value }) }
                    />
                </ScenarioPropertiesNavBar>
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
    )
}