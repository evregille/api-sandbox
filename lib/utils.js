'use client'

const METRONOME_OPENAPI_SPECS_URLS = [
    "https://api.metronome.com/v1/docs/openapi",
    "https://api.metronome.com/v1/openapi/prepaid-credits.json",
    "https://api.metronome.com/v1/docs/openapi?plans=true",
    "https://api.metronome.com/v1/openapi/seats.json",
    "https://api.metronome.com/v1/openapi/invoice-breakdowns.json",
]

import { checkScenarioTitle, injectVariables } from './helper';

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
                validatedParams = JSON.parse(injectVariables(requestParams, scenario )); 
            } catch(e){
                return { error: true, errorMessage: 'Error - something went wrong while formatting your request.'}
            }
        }
        if(requestBody && requestBody.trim().length > 0 && requestBody != "{}" ){
            try {
                validatedBody = JSON.parse(injectVariables(requestBody, scenario));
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

// function to fetch the API specs
// it should return something like this:
// [{ "pathname": { "method": { "description": "", "requestBody": { "example": oject/array, "schema": {  } } , "parameters" } }}]

export async function fetchAPISpec() {
    try {
        const promises = METRONOME_OPENAPI_SPECS_URLS.map( async api_url => {
            const response = await fetch(api_url);
            if (response.status !== 200) {
                return { paths: {}, categories : [], }
            }
            return  response.json()
        })
        const responses = await Promise.all(promises);
        let paths = {},  categories = [],  components = {};
        responses.forEach((r, i) => {
            paths = { ...paths, ...r.paths };
            categories = r.tags ? [ ...categories, ...r.tags.map(e =>  e.name ) ] : categories; 
            components = r.components ? { ...components, ...r.components } : components; 
        })
        paths = formatAPISpec(paths, components);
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
const formatApiSpecObject = ( obj , components ) => {
    if(obj && obj['$ref'])
        obj = formatApiSpecObject(accessPropertyByPath(components, obj["$ref"]), components); 
    else if(obj?.type === 'object' && obj['properties']){
        Object.keys(obj['properties']).forEach( p => {
            if(obj['properties'][p]['$ref']) 
                obj['properties'][p] = formatApiSpecObject(accessPropertyByPath(components, obj['properties'][p]['$ref']), components); 
            else if ( obj['properties'][p].type === 'array' )
                obj['properties'][p]['items'] = formatApiSpecObject(obj['properties'][p]['items'], components );
            else if ( obj['properties'][p].type === 'object' ) 
                obj['properties'][p]['properties'] = formatApiSpecObject(obj['properties'][p]['properties'], components );
        });
    } else if (obj?.type === 'array' && obj.items){
        if(obj.items && obj.items['$ref'])
            obj['items'] = formatApiSpecObject(accessPropertyByPath( components, obj['items']['$ref'] ), components);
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
                            paths[path][method].requestBody["content"]["application/json"]["schema"] = formatApiSpecObject(accessPropertyByPath(components, paths[path][method].requestBody.content["application/json"].schema["$ref"]), components);
                        } else if ( paths[path][method].requestBody.content["application/json"].schema.items &&  paths[path][method].requestBody.content["application/json"].schema.items["$ref"] ){
                            paths[path][method].requestBody["content"]["application/json"]["schema"].items = formatApiSpecObject(accessPropertyByPath(components, paths[path][method].requestBody.content["application/json"].schema["items"]["$ref"]), components);
                        }
                    }
                }
                if(paths[path][method].parameters){
                    paths[path][method].parameters.forEach((p, i) => {
                        if(p["$ref"]){
                            paths[path][method].parameters[i] = accessPropertyByPath(components, p["$ref"])
                        }
                    })
                }
            });
        }
    });
    return paths;
}

const accessPropertyByPath = (obj, path) => {
    const segments = path.split('/').filter(segment => segment !== '' && segment !== '#' && segment !== 'components' );
    let current = obj;
    for (const segment of segments) {
      if (current && current.hasOwnProperty(segment)) {
        current = current[segment];
      } else {
        return undefined; 
      }
    }
    return current;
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
    let scenarioToSave={ ... scenario };
    try{
        if(scenario.properties && scenario.properties.title && checkScenarioTitle(scenario.properties.title)){
            if(scenarioToSave.properties.api_key) delete scenarioToSave.properties.api_key;
            const response = await fetch( encodeURI(`/api/scenario`), {
                method: 'post',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(scenarioToSave),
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


