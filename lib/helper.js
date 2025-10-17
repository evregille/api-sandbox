
const METRONOME_API_BASE_URL = 'https://api.metronome.com';

import { getCurrencyID } from './utils';

// function to handle cases where the saved path does not include version (old saved scenarios)
export const convertPathUrl = (currentPath) => {
    if (currentPath.includes('v1') || currentPath.includes('v2'))
        return currentPath;
    else return `/v1${currentPath}`;
}

// function to update the request Parameters, taking the current value, the specs and the action
export const updateAPIParameters = (currentStringValue, specs, isChecked, keyName) => {
    try {
        let currentJSONValue = JSON.parse(currentStringValue);
        if(isChecked === true) { // inject
            let valueToInject = undefined;
            if(specs.type) { // body
                valueToInject = (specs.type === 'object') ? formatBodySpecs(specs)[ keyName ] : formatBodySpecs(specs)[0][ keyName ];
            } else { // params
                valueToInject = formatParamsSpecs(specs)[ keyName ]
            }
            if(valueToInject){
                if(specs.type === 'array') {
                    return JSON.stringify([{...currentJSONValue[0], [keyName]: valueToInject }])
                } else {
                    return JSON.stringify({...currentJSONValue, [keyName]: valueToInject })
                }
            }
        } else { // delete
            if(specs.type === 'array') delete currentJSONValue[0][keyName]
            else delete currentJSONValue[keyName]
            return JSON.stringify(currentJSONValue)
        }
    } catch(e){
        return undefined
    }
}

// function to format the doc payload object from the API Spec
const formatBodySpecs = (docObject) => {
    return parsePropertiesDoc(
        docObject.type, docObject.type === 'object' 
        ? docObject.properties 
        : docObject.items.properties
    );
}

// function to format an array of parameters into on object
export const formatParamsSpecs = (docObject) => {
    let response = {};
    docObject.forEach(o => {
        response[o.name] = `${o.schema.type}`
    })
    return response;
}

// if type === object, then properties, if type == array, then items
const parsePropertiesDoc = (responseType, properties) => {
    let response  = {}  // either object or array
    if(properties) {
        Object.keys(properties).forEach( key => {
            if(properties[key] && properties[key].type){
                if (properties[key].type === 'string' || properties[key].type === 'number' || properties[key].type === 'boolean'){
                    response[key] = properties[key].enum ? `enum [${properties[key].enum.toString().replaceAll(',',', ')}]` : properties[key].type 
                } 
                else if(properties[key].type === 'object'){
                    if(properties[key].properties){
                        response[key] = parsePropertiesDoc('object', properties[key].properties);
                    } else {// no property object, happens with custom_fields for example
                        response[key]= properties[key].type;
                    }
                } 
                else if(properties[key].type === 'array'){
                    if(properties[key].items.properties)
                        response[key] = parsePropertiesDoc(properties[key].type, properties[key].items.properties );
                    else response[key]= [properties[key].items.type];
                } 
                else {
                    console.log('unknown case', properties[key])
                }
            }
            else {
                console.log('no type', properties, properties[key])
            }
            
        })
    } else {
        console.log('error missing properties', responseType, properties)
    }
    return responseType === 'array' ? [response] : response;
}

// take the current API payload and inspect to generate the list of checked/unchecked parameters.
export const createAPIParametersList = (stringObject, specs) => {
    let list = undefined
    if(stringObject && stringObject.length > 0){
        try {
            const JSONObject = JSON.parse(stringObject);
            let data = undefined;
            if(specs.type)
                data = ( specs.type === 'object') ? formatBodySpecs(specs) : formatBodySpecs(specs)[0]
            else 
                data = formatParamsSpecs(specs);
            list = Object.keys(data).map(el => {
                return {
                    value: el,
                    required: specs.required && specs.required.findIndex(a => a === el) > -1 ? true : false,
                    checked: !specs.type || specs.type === 'object' ? ((JSONObject[el]) ? true : false) : ((JSONObject[0][el])? true : false)
                }
            })
        } catch(e) {
            console.log('error', e)
            return undefined
        }
    } 
    return list
}

// check the validity of the title for scenario
// Bucket names should follow DNS naming conventions, which include being 3–63 characters long, starting and ending with a lowercase letter or number, and containing lowercase letters, numbers, periods, hyphens, and underscores
export const checkScenarioTitle = (title) => {
    const invalidChars = /[\x00-\x1F\x7F"<>|?*]/;
    if(!title || title.trim().length < 3 ||  title.trim().length > 61) return false;
    if(/[A-Z]/.test(title[0]) || /[A-Z]/.test(title[ title.length-1 ])) return false ; // check for upper first or last character
    if(title.includes(' ')) return false
    if (invalidChars.test(title)) return false;
    if (title.startsWith('/') || title.endsWith('/')) return false; // Check for leading or trailing slashes
    if (title.includes('//')) return false;  // Check for consecutive slashes
    return true;
}

// function to inject variables 
/* Function to format any parameter or variable */
/**{{parameters.}} */
export const injectVariables = async (stringObject, scenario, apiKey) => {
    const variables = stringObject ? stringObject.match(/(?<={{\s*).*?(?=\s*}})/gs) : [];
    if(!variables || variables.length === 0) return stringObject ;
    
    const values = await Promise.all(variables.map(async (v) => { // set values for each variable
        if(v.split('.')[0].includes("block[")){
            try {
                // Extract block index from "block[0]" format
                const blockMatch = v.split('.')[0].match(/block\[(\d+)\]/);
                if (!blockMatch) return undefined;
                
                const blockIndex = Number(blockMatch[1]);
                const block = scenario.blocks[blockIndex];
                
                if (!block || !block.response) {
                    console.warn(`Block ${blockIndex} not found or has no response`);
                    return undefined;
                }
                
                // Navigate through the response object using the remaining path
                const pathParts = v.split('.').slice(1);
                return pathParts.reduce((obj, part) => {
                    if (obj && typeof obj === 'object') {
                        return obj[part];
                    }
                    return undefined;
                }, block.response);
            } catch (error) {
                console.error('Error accessing block response:', error);
                return undefined;
            }
        }
        else if(v.split('.')[0].includes('vars')){
            let jsonVariables = undefined;
            if( scenario.properties && scenario.properties.variables ){
                try {
                    jsonVariables = JSON.parse(scenario.properties.variables);
                } catch(e){
                    return undefined;
                }
                return jsonVariables[v.split('.')[1]]
            }
            return undefined;
        } else if (v.split('.')[0] === 'function'){
            switch (v.split('.')[1]){
                case 'uuid':
                    return generateUUID();
                case 'currency':
                    return await getCurrencyID(v.split('.')[2], apiKey);
                default:
                    return undefined;
            }
        }
        else return undefined;
    }));
    
    // Replace variables with their resolved values
    variables.forEach((variable, i) => {
        const value = values[i];
        if (value !== undefined && value !== null) {
            stringObject = stringObject.replace(`{{${variable}}}`, value);
        }
    });
    
    return stringObject;
}


export const filterPathsList = (paths, tag) => {
    let apisList = {};
    for (const [pathName, pathValue] of Object.entries(paths)) {
        for (const [methodName, methodValue] of Object.entries(pathValue)){
            if(methodValue.tags && Array.isArray(methodValue.tags) && methodValue.tags.indexOf(tag) !== -1){
                apisList[pathName] = pathValue;
            }
        }
    }
    return apisList
}


export const convertCurlCommand = (apiBlock) => {
    const {path, method, requestParams, requestBody, apiSpec } = apiBlock;
    let requestParamsJson = undefined, requestBodyJson = undefined, urlParams = '';
    const errorJSON = {
        error: true,
        message: "Error - you don't have a request properly formatted to generate a curl command"
    }
    if(!path || path.length === 0 || !method || method.length === 0 ) return errorJSON;
    let endpoint = `${METRONOME_API_BASE_URL}${path}`;

    if( requestParams && requestParams.length > 0 ) { 
        try { requestParamsJson = JSON.parse(requestParams); } 
        catch (e) { return errorJSON }
        if(apiSpec.parameters.filter(el => el.in === "path").length > 0){
            apiSpec.parameters.filter(el => el.in === "path").forEach(a => {
                endpoint = endpoint.replace(`{${a.name}}`, requestParamsJson[a.name])
            });
        }

        if(apiSpec.parameters.filter(el => el.in === "query").length > 0) {
            apiSpec.parameters.filter(el => el.in === "query" && Object.keys(requestParamsJson).indexOf(el.name) !== -1).forEach(a => {
                urlParams = urlParams + `\\ \n -d "${a.name}=${requestParamsJson[a.name]}"`
            });
        }
    }
    
    let curlCommand = `curl -X ${method.toUpperCase()} ${endpoint} \\ \n -H "Authorization: Bearer <TOKEN>" \\ \n -H "Content-Type: application/json" ${urlParams.length >0 ? urlParams : ''}`;
    if( requestBody && requestBody.length > 0 ) {
        try{ requestBodyJson = JSON.parse(requestBody); } 
        catch (e) { return errorJSON }
        curlCommand += `\\ \n -d ' ${JSON.stringify(requestBodyJson).replaceAll('{', '{ \n  ').replaceAll('}', '\n}').replaceAll(',', ', \n  ')}'`
    }
    return {curlCommand}
}

export const generateUUID = () => { 
    let d = new Date().getTime(), d2 =  0; 
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16;//random number between 0 and 16
        if(d > 0){//Use timestamp until depleted
            r = (d + r)%16 | 0;
            d = Math.floor(d/16);
        } else {//Use microseconds since page-load if supported
            r = (d2 + r)%16 | 0;
            d2 = Math.floor(d2/16);
        }
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

export const countDecimals = (value) => {
    if(Math.floor(value) === value) return 0;
    return value.toString().split(".")[1].length || 0; 
}

export const getRandomNumber = (min, max, decimals) => {
    const random = Math.random() * (max - min) + min;
    return parseFloat(random.toFixed(decimals));
}

export const generateRandomDate = (start, end) => {
    const earliestTimestamp = (new Date(start)).getTime(), latestTimestamp = (new Date(end)).getTime();;
    const randomTimestamp = Math.random() * (latestTimestamp - earliestTimestamp) + earliestTimestamp;
    return new Date(randomTimestamp).toISOString();
}

export const calculateTimePickerDate = (numberOfDays) => {
    const daysAgo = new Date((new Date()).setDate((new Date()).getDate() - numberOfDays));
    const formatDate = (date) => {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
        const y = date.getFullYear();
        return `${y}-${m}-${d}`;
    };
    return formatDate(daysAgo);
}