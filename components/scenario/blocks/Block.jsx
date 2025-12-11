'use client'

import { useState , useEffect} from 'react';

import CodeEditor from './CodeEditor';
import { 
    createAPIParametersList , 
    updateAPIParameters, 
    filterPathsList,
    convertCurlCommand, 
    goToNextPage, 
    convertPathUrl } from '../../../lib/helper';

import {BlockNavBar} from './BlockNavBar';
import Button from '../../button/Button';
import {Select , Label, CheckBoxList, Input } from  '../../form/form';
import Icon from '../../icon/Icon';
import Tooltip from '../../tooltip/Tooltip';
import classes from './Block.module.css';


export default function Block ( { 
    emptyBlock, 
    apiBlock,  
    blockIndex, 
    apis,
    deleteBlock, updateBlock, duplicateBlock, sendApiRequest }){
    const [ pathsFiltered , setPathsFiltered] = useState(Object.keys(apis.paths));
    console.log('apiBlock', apiBlock)
    console.log('apis', apis)
    const [ methodsFiltered, setMethodsFiltered ] = useState(apiBlock.path && apiBlock.path.length > 0 ? Object.keys(apis.paths[convertPathUrl(apiBlock.path)]) : []);

    const [ isParamsDocVisible, setIsParamsDocVisible ] = useState(true);
    const [ isBodyDocVisible, setIsBodyDocVisible ] = useState(false);
    const [ isDescriptionVisible, setIsDescriptionVisible ] = useState(false);
 
    // initiate if any values passed
    useEffect( () => {
        if(apiBlock && apiBlock.objectType) 
            setPathsFiltered(Object.keys(filterPathsList(apis.paths, apiBlock.objectType)))

        if(apiBlock && apiBlock.objectType && apiBlock.path)
            setMethodsFiltered( Object.keys(apis.paths[apiBlock.path]));
    }, [apiBlock]);

    // Auto-select first method when methods list changes
    useEffect(() => {
        if (methodsFiltered.length > 0 && (!apiBlock.method || !methodsFiltered.includes(apiBlock.method))) {
            // Only auto-select if we have a valid path and the method is not already set correctly
            if (apiBlock.path && apiBlock.path.length > 0) {
                // Simulate the method selection to properly initialize all API spec data
                const selectedMethod = methodsFiltered[0];
                const data = apis.paths[apiBlock.path][selectedMethod];
                let parameters = undefined, parametersProperties = undefined ;
                
                if(data.parameters && data.parameters.length > 0) {
                    parameters = data.parameters.map( p => {return { [p.name] : p.example } })
                        .reduce((r, c) => {
                            for(var key in c) {
                                if (c.hasOwnProperty(key)) r[key] = c[key];
                            }
                            return r;
                        }, {});
                    parametersProperties = data.parameters
                }
                
                updateBlock({
                    ...apiBlock, 
                    method: selectedMethod, 
                    apiSpec: data,
                    requestParams: JSON.stringify(parameters), 
                    requestBody: data.requestBody && (data.requestBody["content"]["application/json"]["schema"]["properties"] || data.requestBody["content"]["application/json"]["schema"]["items"]) ?  (data.requestBody["content"]["application/json"]["example"] ? JSON.stringify(data.requestBody["content"]["application/json"]["example"]) : JSON.stringify({})) : undefined,
                    requestBodyProperties: data.requestBody && (data.requestBody["content"]["application/json"]["schema"]["properties"] || data.requestBody["content"]["application/json"]["schema"]["items"]) ? data.requestBody["content"]["application/json"]["schema"] : undefined,
                    requestParamsProperties: parametersProperties, 
                }, blockIndex);
            }
        }
    }, [methodsFiltered, apiBlock.path]);

    const listParametersBody = createAPIParametersList(apiBlock.requestBody, apiBlock.requestBodyProperties);
    const listParametersURL = createAPIParametersList(apiBlock.requestParams, apiBlock.requestParamsProperties);
    
    const onClickCheckBox = (key, isChecked, type ) => {
        if(type === "body") {
            updateBlock({
                ...apiBlock,
                requestBody: updateAPIParameters(apiBlock.requestBody, apiBlock.requestBodyProperties, isChecked, key)
            }, blockIndex)
        } else {
            updateBlock({
                ...apiBlock,
                requestParams: updateAPIParameters(apiBlock.requestParams, apiBlock.requestParamsProperties, isChecked, key)
            }, blockIndex)
        }
    }

    const handleApiRequest = async (e) => {
        e.preventDefault()
        sendApiRequest(blockIndex)
    }

    const handleResetResponse = () => {
        updateBlock({
            ...apiBlock,
            response: undefined
        }, blockIndex)
    }

    const handleBodyRequestChange =  (updatedContent, previousContent, { contentErrors, patchResult }) => {
        updateBlock({...apiBlock, requestBody: updatedContent.text}, blockIndex)
    }

    const handleParamsRequestChange =  (updatedContent, previousContent, { contentErrors, patchResult }) => {
        updateBlock({...apiBlock, requestParams: updatedContent.text}, blockIndex)
    }

    const handleShowParamsDocClick = () => {
        setIsParamsDocVisible(!isParamsDocVisible);
    }

    const handleShowBodyDocClick = () => {
        setIsBodyDocVisible(!isBodyDocVisible);
    }

    const handleShowDescriptionClick = () => {
        setIsDescriptionVisible(!isDescriptionVisible);
    }
    const exportCurlCommand = (e) => {
        const response = convertCurlCommand(apiBlock);
        if(!response.error) navigator.clipboard.writeText(response.curlCommand);
    }

    const onSelectHanlder = (e) => {
        switch(e.target.id){
            case 'type':
                if(e.target.value !== null && e.target.value !== undefined && e.target.value !== "") {
                    const apisList = filterPathsList(apis.paths, e.target.value);
                    updateBlock({  ...emptyBlock, title: apiBlock.title, objectType: e.target.value, }, blockIndex);
                    setPathsFiltered(Object.keys(apisList));
                    // setMethodsFiltered([])
                }
                else  setPathsFiltered(Object.keys(apis.paths))
                break;
            case 'endpoint':
                updateBlock({ ...emptyBlock, objectType: apiBlock.objectType, path: e.target.value, title: apiBlock.title }, blockIndex)
                setMethodsFiltered(e.target.value && e.target.value.length > 0 ? Object.keys(apis.paths[e.target.value]) : [])
                break;
            case 'method':
                const data = apis.paths[apiBlock.path][e.target.value];
                let parameters = undefined, parametersProperties = undefined ;
                if(data.parameters && data.parameters.length > 0) {
                    parameters = data.parameters.map( p => {return { [p.name] : p.example } }) // create a list of properties where we have example
                        .reduce((r, c) => {
                            for(var key in c) {
                                if (c.hasOwnProperty(key)) r[key] = c[key];
                            }
                            return r;
                        }, {});
                    parametersProperties = data.parameters
                }
                
                updateBlock({
                    ...apiBlock, 
                    method: e.target.value, 
                    apiSpec: data,
                    requestParams: JSON.stringify(parameters), 
                    requestBody: data.requestBody && (data.requestBody["content"]["application/json"]["schema"]["properties"] || data.requestBody["content"]["application/json"]["schema"]["items"]) ?  (data.requestBody["content"]["application/json"]["example"] ? JSON.stringify(data.requestBody["content"]["application/json"]["example"]) : JSON.stringify({})) : undefined,
                    requestBodyProperties: data.requestBody && (data.requestBody["content"]["application/json"]["schema"]["properties"] || data.requestBody["content"]["application/json"]["schema"]["items"]) ? data.requestBody["content"]["application/json"]["schema"] : undefined,
                    requestParamsProperties: parametersProperties, 
                }, blockIndex); 
                break;
            case 'blockTitle':
                updateBlock({
                    ...apiBlock, 
                    title: e.target.value,
                }, blockIndex)
                break;
            default:
                break;
        }
    }

    return (
        <div className={`${classes.block} ${apiBlock.response && !apiBlock.response.error && apiBlock.response.status < 400? classes.success : apiBlock.response && (apiBlock.response.error || apiBlock.response.status > 399) ? classes.error : ''}`}>
            <BlockNavBar blockIndex={blockIndex} deleteBlock={deleteBlock} duplicateBlock={duplicateBlock} exportCurlCommand={exportCurlCommand}/>
            <div className={classes.content}>
                <div className={classes.row}>
                    <Input 
                        label={"Notes"} 
                        selectedValue={apiBlock.title} 
                        onChangeMethod={onSelectHanlder} 
                        id="blockTitle"
                        countRows = {3}
                    />
                </div>
                <div className={classes.row}>
                    <Select 
                        id={"type"}
                        label={"Category"}
                        selectedValue={apiBlock.objectType}
                        options={apis.categories}
                        onChangeMethod={onSelectHanlder}
                    />
                </div>
                <div className={classes.row}>
                    <Select 
                        id={"endpoint"}
                        label={"Endpoint"}
                        selectedValue={apiBlock.path }
                        options={pathsFiltered}
                        onChangeMethod={onSelectHanlder}
                    />
                </div>
                <div className={classes.row}>
                    <Select 
                        id={"method"}
                        label={"Method"}
                        selectedValue={apiBlock.method }
                        options={methodsFiltered}
                        onChangeMethod={onSelectHanlder}
                    />
                </div>
                <div className={classes.row}>
                    <div>
                        { apiBlock.path && apiBlock.method && <>
                            <Label>API Description <a className={"blockLink"} onClick={ handleShowDescriptionClick }>{ isDescriptionVisible ? '(HIDE)' : '(SHOW)' }</a></Label>
                            { isDescriptionVisible &&
                                <span className={classes.summary}>
                                    {apis.paths[apiBlock.path][apiBlock.method]?.description}
                                </span>
                            }
                        </>}
                    </div>
                </div> 
                { apiBlock.requestParamsProperties && Object.keys(apiBlock.requestParamsProperties).length > 0 &&
                <>
                    <div className={classes.row}>
                        <div className={classes.container}>
                            <Label>Request URL Parameters</Label>
                            <CodeEditor
                                content={{ text: apiBlock.requestParams && apiBlock.requestParams.length > 0 ? apiBlock.requestParams : "{}" }}
                                readOnly={ false }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                                onChange = {handleParamsRequestChange}
                            />
                        </div>
                    </div>
                    <div className={classes.row}>
                        <div className={classes.container}>
                            <Label>Available URL Parameters <a className={"bodyLink"} onClick={ handleShowParamsDocClick }>{ isParamsDocVisible ? '(HIDE)' : '(SHOW)' }</a></Label>
                            { isParamsDocVisible &&  
                                <CheckBoxList 
                                    list={listParametersURL}
                                    onClickCheckBox={ (e) => onClickCheckBox(e.target.id, e.target.checked, 'url')}
                            />
                            }
                        </div>
                    </div>
                </>}
                { apiBlock.requestBodyProperties && Object.keys(apiBlock.requestBodyProperties).length > 0 &&
                <>
                    <div className={classes.row}>
                        <div className={classes.container}>
                            <Label>Request Body</Label>
                            <CodeEditor
                                content={{ text: apiBlock.requestBody && apiBlock.requestBody.length > 0 ? apiBlock.requestBody : "{}" }}
                                readOnly={ false }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                                onChange = {handleBodyRequestChange}
                            />
                        </div>
                    </div>
                    <div className={classes.row}>
                        <div className={classes.container}>
                            <Label>Available Body Parameters <a className={"blockLink"} onClick={ handleShowBodyDocClick }>{ isBodyDocVisible ? '(HIDE)' : '(SHOW)' }</a></Label>
                            { isBodyDocVisible &&
                                <CheckBoxList 
                                    list={listParametersBody}
                                    onClickCheckBox={ (e) => onClickCheckBox(e.target.id, e.target.checked, 'body')}
                                />
                            }
                        </div>
                    </div>
                </>}

                <div className={classes.actions}>
                    <Button onClickMethod={handleApiRequest}>SEND</Button>
                </div>
                <div className={classes.row}>
                    { apiBlock.response && Object.keys(apiBlock.response).length > 0 &&
                        <div className={classes.container}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <Label>API Response</Label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    { 
                                        apiBlock.response.result && apiBlock.response.result.next_page && 
                                            <span className={classes.next}><Tooltip tooltipText={"go to next page"}><Icon
                                                onClickMethod={ () => { sendApiRequest( blockIndex, apiBlock.response.result.next_page ) } }
                                                iconClassName="fa fa-fw fa-forward" 
                                                iconSize="small"
                                            /></Tooltip></span>
                                    }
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
                                content={{ json: apiBlock.response }}
                                readOnly={ true }
                                mode = { 'text' }
                                indentation = {2}
                                mainMenuBar = { false }
                                navigationBar = { false }
                            />
                        </div>}
                </div>
            </div>
        </div>
    );
}
