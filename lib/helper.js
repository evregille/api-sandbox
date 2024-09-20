
const METRONOME_API_BASE_URL = 'https://api.metronome.com/v1/';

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
export const formatBodySpecs = (docObject) => {
    return parsePropertiesDoc(docObject.type, docObject.type === 'object' ? docObject.properties : docObject.items.properties);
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
            if (properties[key].type === 'string' || properties[key].type === 'number' || properties[key].type === 'boolean'){
                response[key] = `${properties[key].type}${properties[key].enum ? ` ${properties[key].enum}` : ''}` 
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
        })
    } else {
        console.log('error missing properties')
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
            if(specs.type){
                data = (specs.type && specs.type === 'object') ? formatBodySpecs(specs) : formatBodySpecs(specs)[0]
            } else {
                data = formatParamsSpecs(specs)
            }
            
            list = Object.keys(data).map(el => {
                return {
                    value: el,
                    checked: !specs.type || specs.type === 'object' ? ((JSONObject[el]) ? true : false) : ((JSONObject[0][el])? true : false)
                }
            })
        } catch(e) {
            return undefined
        }
    } 
    return list
}

// check the validity of the title for scenario
export const checkScenarioTitle = (title) => {
    if(title && title.trim().length > 0) return true;
    else return false;
}

// function to inject variables 

/* Function to format any parameter or variable */
export const injectVariables = (stringObject, scenario) => {
    if(stringObject.includes("block[")){
        let jsonObject = JSON.parse(stringObject);
        const keys = Object.keys(jsonObject).filter(key => typeof(jsonObject[key]) === 'string' && jsonObject[key].includes("block["));
        
        keys.forEach(key => {
            jsonObject[key] = jsonObject[key].substring(9).split('.').reduce(
                (o,i)=> {
                    if(i.includes('[')){
                        return o[i.split('[')[0]][i.split('[')[1].substring(0,1)]
                    }
                    return o[i]
                }, scenario.blocks[Number(jsonObject[key].substring(6,7))].response);
        })
        return JSON.stringify(jsonObject)
    }
    
    else return stringObject;
}


export const filterPathsList = (paths, tag) => {
    let apisList = {};
    for (const [pathName, pathValue] of Object.entries(paths)) {
        for (const [methodName, methodValue] of Object.entries(pathValue)){
            if(methodValue.tags.indexOf(tag) !== -1){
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
        curlCommand += `\\ \n -d ' ${JSON.stringify(requestBodyJson).replaceAll('{', '{ \n  ').replaceAll(',', ', \n  ')}'`
    }
    return {curlCommand}
}