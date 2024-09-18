'use server'

const API_SPECS = [
    "https://api.metronome.com/v1/openapi/prepaid-credits.json",
    "https://api.metronome.com/v1/openapi.json",
    "https://api.metronome.com/v1/openapi/contracts.json",
    "https://api.metronome.com/v1/openapi/seats.json",
    "https://api.metronome.com/v1/openapi/invoice-breakdowns.json",
]

const METRONOME_API_URL = "https://api.metronome.com/v1"
const METRONOME_API_KEY = "ec80c21c99f42f649a63eac81ca4e3cd49a755a09b6e5d8b5d9d3ed10ae45794"

const HEADERS = {
    "Content-Type": "application/json",
    "Authorization" : `Bearer ${METRONOME_API_KEY}`
}
import { putObject, listObjects, getObject, deleteObject } from './db';

export const metronomeApiRequest = async ({path, method, requestParams, requestBody ,apiSpec }, scenario) => {
    let endpoint = `${METRONOME_API_URL}${path}`;
    let stringBody = requestBody;
    try {
        if(requestParams && requestParams.trim().length > 0 && requestParams != "{}" ){
            try {
                const requestParamsJSON = JSON.parse(injectVariables(requestParams, scenario ));
                if(apiSpec.parameters){
                    if(apiSpec.parameters.filter(el => el.in === "path").length > 0){
                        apiSpec.parameters.filter(el => el.in === "path").forEach(a => {
                            endpoint = endpoint.replace(`{${a.name}}`, requestParamsJSON[a.name])
                        });
                    }
                    let url = new URL(endpoint)
                    if(apiSpec.parameters.filter(el => el.in === "query").length > 0) {
                        apiSpec.parameters.filter(el => el.in === "query" && Object.keys(requestParamsJSON).indexOf(el.name) !== -1).forEach(a => {
                            url.searchParams.append(a.name, requestParamsJSON[a.name]);
                        });
                    }
                    endpoint = url.toString()
                }
            } catch(e){
                return { error: true, errorMessage: 'Error - something went wrong while formatting your request.'}
            }
        }
        if(requestBody && requestBody.trim().length > 0 && requestBody != "{}" ){
            stringBody = injectVariables(stringBody, scenario);
        }
        const response = await fetch(endpoint, {
            method: method,
            headers: HEADERS,
            body: stringBody && stringBody.length >0 ? stringBody : (method.toLowerCase() === 'post') ? "{}" : undefined
        });
      
        const json = await response.json();
        return {
            status: response.status,
            result : json
        };
    } catch (error) {
        return { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    }
}

/* Function to format any parameter or variable */
const injectVariables = (stringObject, scenario) => {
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


export async function fetchAPISpec() {
    try {
        const promises = API_SPECS.map( async api_url => {
            const response = await fetch(api_url);
            if (response.status !== 200) {
                return { paths: [], tags : [], }
            }
            return  response.json()
        })
        const responses = await Promise.all(promises);
        let paths = {},  tags = [];
        responses.forEach((r, i) => {
            paths = { ...paths, ...r.paths };
            tags = [ ...tags, ...r.tags ]; 
        })
        return {
            paths,
            tags: [ ...new Set(tags) ]
        };
    } catch (error) {
      console.error('fetchAPISpec Error:', error);
      throw new Error('Failed to fetch fetchAPISpec.');
    }
}

const checkScenarioTitle = (title) => {
    if(title && title.trim().length > 0) return true;
    else return false;
}

export const saveScenario = async (scenario, userName) => {
    if(scenario.properties && scenario.properties.title && checkScenarioTitle(scenario.properties.title))
        return await putObject(userName, scenario.properties.title || '', scenario);
    else return {
        error: true,
        message: "Error with the scenario title."
    }
}

export const listScenarios = async (userName) => {
    return await listObjects(userName);
}

export const fetchScenario = async (userName, fileName) => {
    console.log(userName, fileName)
    return await getObject(userName, fileName);
}

export const deleteScenario = async (userName, fileName) => {
    return await deleteObject(userName, fileName);
}
