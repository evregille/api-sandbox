'use client'

import ADDITIONAL_PATHS from './additionalPaths.json' assert { type: 'json' };

const METRONOME_OPENAPI_CONTRACTS_SPECS_URLS = [
    "https://api.metronome.com/v1/docs/openapi",
]

const METRONOME_OPENAPI_PLANS_SPECS_URLS = [
    "https://api.metronome.com/v1/docs/openapi?plans=true",
    "https://api.metronome.com/v1/openapi/seats.json",
    "https://api.metronome.com/v1/openapi/prepaid-credits.json",
]

import { 
    checkScenarioTitle, 
    countDecimals, 
    getRandomNumber, 
    injectVariables, 
    generateRandomDate, 
    generateUUID 
} from './helper';

// function to run the metronome API request
export const metronomeApiRequest = async ({path, method, requestParams, requestBody ,apiSpec }, scenario, next_page) => {
    if(!scenario?.properties?.api_key || scenario.properties.api_key.length === 0) return {
        error: true,
        message: "Missing API Key."
    }
    let validatedBody = undefined, validatedParams = undefined ;
    try {
        if(requestParams && requestParams.trim().length > 0 && requestParams != "{}" ){
            try {
                validatedParams = JSON.parse(await injectVariables(requestParams, scenario, scenario.properties.api_key )); 
            } catch(e){
                return { error: true, errorMessage: 'Error - something went wrong while formatting your request.'}
            }
        }
        if(requestBody && requestBody.trim().length > 0 && requestBody != "{}" ){
            try {
                validatedBody = JSON.parse(await injectVariables(requestBody, scenario));
            } catch(e){
                return { error: true, errorMessage: 'Error - something went wrong while formatting your request.'}
            }
        }
        if(next_page){
            validatedParams = validatedParams === undefined ? { next_page,} : { ... validatedParams, next_page}
        }
        const response = await fetch('/api/metronome', {
            method: "post",
            body: JSON.stringify({
                api_key: scenario.properties.api_key,
                path, method, apiSpec,
                requestParams: validatedParams, 
                requestBody: validatedBody ,
            })
        });
        return await response.json();
      
    } catch (error) {
        return { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    }
}

// fetch a billable metric details
export const metronomeBillableMetricGet = async (billable_metric_id, api_key) => {
    if(!api_key || api_key.length === 0) return {
        error: true,
        message: "Missing API Key."
    }
    try {
        const response = await fetch('/api/metronome/billable-metric', {
            method: "post",
            body: JSON.stringify({
                api_key, billable_metric_id,
            })
        });
        return await response.json();
    } catch (error) {
        return { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    }
}

// send up to 100 events to Metronome
export const metronomeSendEvents = async (count_events, billable_metric, customer_id, api_key, timestamp_start, timestamp_end) => {
    let events = [];
    for(let i = 0; i < count_events; i++ ) {
        let properties = {}
        billable_metric.property_filters.forEach(p => {
            if(p.in_values)
                properties[p.name] = p.choice === "" ? p.in_values[Math.floor(Math.random() * p.in_values.length)] : p.choice
            else {
                if( p.choice.list && p.choice.list.length > 0 )
                    properties[p.name] = p.choice.list.split(',')[Math.floor(Math.random() * p.choice.list.split(',').length)].trim();
                else if (p.choice.min && p.choice.max){
                    properties[p.name] = getRandomNumber(p.choice.min, p.choice.max, Math.max(countDecimals(p.choice.min, p.choice.max)))
                }
            }
        })
        events[i] = {
            customer_id,
            timestamp: generateRandomDate(timestamp_start, timestamp_end),
            transaction_id: generateUUID(),
            event_type: billable_metric.event_type_filter.in_values[0],
            properties,
        }
    }
    try {
        const response = await fetch('/api/metronome/ingest-events', {
            method: "post",
            body: JSON.stringify({
                api_key, events,
            })
        });
        const responseJSON = await response.json();
        return {
            response: responseJSON,
            events,
        }
    } catch (error) {
        return { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    }
}

// function to fetch the API specs
// it should return something like this:
// [{ "pathname": { "method": { "description": "", "requestBody": { "example": oject/array, "schema": {  } } , "parameters" } }}]

export async function fetchAPISpec(api_type) {
    const URLS = (api_type === "plans") ? METRONOME_OPENAPI_PLANS_SPECS_URLS : METRONOME_OPENAPI_CONTRACTS_SPECS_URLS;
    try {
        const promises = URLS.map( async api_url => {
            const response = await fetch(api_url);
            if (response.status !== 200) {
                return { paths: {}, categories : [], components:{} }
            }
            return  response.json()
        })
        let responses = await Promise.all(promises);
        let paths = {},  categories = [],  components = {};

        responses.forEach((r, i) => {
            paths = { ...paths, ...r.paths };
            categories = r.tags ? [ ...categories, ...r.tags.map(e =>  e.name ) ] : categories; 
            components = r.components ? { ...components, ...r.components } : components; 
        })
        paths = {...formatAPISpec(paths, components), ...ADDITIONAL_PATHS };
        console.log(paths)
        return {
            paths,
            categories: [ ...new Set(categories) ],
        };
    } catch (error) {
        console.log(error)
      return {error: true, message: 'Error fetching Metronome APIs specs'}
    }
}

// parse the specs and search for ref to components to inject
const formatApiSpecProperties = ( obj , components ) => {
    console.log(obj, components)
    if(obj && obj['$ref'])
        obj = formatApiSpecProperties(schemasOrParametersComponents(components, obj["$ref"]), components); 
    else if(obj?.type === 'object' && obj['properties']){
        Object.keys(obj['properties']).forEach( p => {
            if(obj['properties'][p]['$ref']) 
                obj['properties'][p] = formatApiSpecProperties(schemasOrParametersComponents(components, obj['properties'][p]['$ref']), components); 
            else if ( obj['properties'][p].type === 'array' )
                obj['properties'][p]['items'] = formatApiSpecProperties(obj['properties'][p]['items'], components );
            else if ( obj['properties'][p].type === 'object' ) 
                obj['properties'][p]['properties'] = formatApiSpecProperties(obj['properties'][p]['properties'], components );
        });
    } else if (obj?.type === 'array' && obj.items){
        if(obj.items && obj.items['$ref'])
            obj['items'] = formatApiSpecProperties(schemasOrParametersComponents( components, obj['items']['$ref'] ), components);
    }
    return obj;
}
// function to replace the references to components by its value
const formatAPISpec = (paths, components) => {
    Object.keys(paths).forEach(path => { 
        if(Object.keys(paths[path]).length > 0) { // if any method
            Object.keys(paths[path]).forEach(method => { 
                if(paths[path][method].requestBody){ // if body parameters
                    if( paths[path][method].requestBody["content"]?.["application/json"]?.["schema"] ){
                        if(paths[path][method].requestBody.content["application/json"].schema["$ref"]){
                            paths[path][method].requestBody["content"]["application/json"]["schema"] = formatApiSpecProperties(schemasOrParametersComponents(components, paths[path][method].requestBody.content["application/json"].schema["$ref"]), components);
                        } else if ( paths[path][method].requestBody.content["application/json"].schema.items &&  paths[path][method].requestBody.content["application/json"].schema.items["$ref"] ){
                            paths[path][method].requestBody["content"]["application/json"]["schema"].items = formatApiSpecProperties(schemasOrParametersComponents(components, paths[path][method].requestBody.content["application/json"].schema["items"]["$ref"]), components);
                        }
                    }
                }
                if(paths[path][method].parameters){
                    paths[path][method].parameters.forEach((p, i) => {
                        if(p["$ref"]){
                            paths[path][method].parameters[i] = schemasOrParametersComponents(components, p["$ref"])
                        }
                    })
                }
            });
        }
    });
    return paths;
}

const schemasOrParametersComponents = (components, path) => {
    const segments = path.split('/').filter(segment => segment !== '' && segment !== '#' && segment !== 'components' );
    if(segments && segments.length >0){
        if(components[segments[0]][segments[1]].hasOwnProperty('allOf')){
            let props = {}; // assuming it is always an object
            let required = [];
            components[segments[0]][segments[1]]["allOf"].forEach(el => {
                if( el.hasOwnProperty("$ref") ){
                    const r = schemasOrParametersComponents(components, el["$ref"]);
                    if(r["properties"]) props = {...props, ...r["properties"] };
                    if(r["required"]) required = [... required, ...r["required"]];
                }
                else {
                    if(el["properties"]) props = {...props, ...el["properties"] };
                    if(el["required"]) required = [... required, ...el["required"]];
                }
            });
            return { "type": "object", "properties": props, "required": required };
        }
        return components[segments[0]][segments[1]];
    }
    else return undefined;
}

// BACKEND API REQUESTS
export const listScenarios = async () => {
    try{
        const response = await fetch('/api/scenarios', {
            method: 'get',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return await response.json();
    } catch (error) {
        return { error: true, errorMessage: `Error fetching scenarios ${JSON.stringify(error)}`}
    }
}

export const fetchScenario = async (filename) => {
    try{
        const response = await fetch( encodeURI(`/api/scenario/?filename=${filename}`), {
            method: 'get',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return await response.json();
    } catch (error) {
        return { 
            error: true, 
            errorMessage: `Error fetching scenarios ${JSON.stringify(error)}`
        }
    }
}

export const deleteScenario = async (filename) => {
    try{
        const response = await fetch( encodeURI(`/api/scenario/?filename=${filename}`), {
            method: 'delete',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return await response.json();
    } catch (error) {
        return { 
            error: true, 
            errorMessage: `Error fetching scenarios ${JSON.stringify(error)}`
        }
    }
}

export const saveScenario = async (scenario) => {
    scenario["properties"]["api_key"]=""
    try{
        if(scenario.properties && scenario.properties.title && checkScenarioTitle(scenario.properties.title)){
            // if(scenarioToSave.properties.api_key) delete scenarioToSave.properties.api_key;
            const response = await fetch( encodeURI(`/api/scenario`), {
                method: 'post',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(scenario),
            });
            return await response.json();
        }
        else return {
            error: true,
            message: "Please provide a valid title: 3 to 60 characters without any space and no uppercase first or last character."
        }
    } catch (error) {
        return { 
            error: true, 
            message: `Error saving scenarios ${JSON.stringify(error)}`
        }
    }
}

export const getCurrencyID = async (currencyName, apiKey) => {
    try {
        const response = await metronomeApiRequest({path: '/v1/credit-types/list', method: 'get'},{properties: {api_key: apiKey}}, undefined );
        console.log('getCurrencyID', response);
        if(response?.result?.data?.length > 0){
            if(response.result.data.filter( el => el["name"].toLowerCase().includes(currencyName)).length > 0) {
                return response.result.data.filter( el => el["name"].toLowerCase().includes(currencyName))[0].id
            }
            else return undefined
        } else{
            return undefined
        }
    } catch (error){
        return undefined
    }
}
