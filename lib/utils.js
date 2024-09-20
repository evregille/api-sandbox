'use client'
const METRONOME_OPENAPI_SPECS_URLS = [
    "https://api.metronome.com/v1/openapi/prepaid-credits.json",
    "https://api.metronome.com/v1/openapi.json",
    "https://api.metronome.com/v1/openapi/contracts.json",
    "https://api.metronome.com/v1/openapi/seats.json",
    "https://api.metronome.com/v1/openapi/invoice-breakdowns.json",
]

import { checkScenarioTitle, injectVariables } from './helper';

export const metronomeApiRequest = async ({path, method, requestParams, requestBody ,apiSpec }, scenario) => {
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
        const response = await fetch('/api/metronome', {
            method: "post",
            body: JSON.stringify({
                api_key: scenario.properties.api_key,
                path, method, apiSpec,
                requestParams: validatedParams, requestBody: validatedBody ,
            })
        });
        return await response.json();
      
    } catch (error) {
        return { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    }
}

export async function fetchAPISpec() {
    try {
        const promises = METRONOME_OPENAPI_SPECS_URLS.map( async api_url => {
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
      return {error: true, message: 'Error fetching Metronome APIs specs'}
    }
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
            message: "Error with the scenario title."
        }
    } catch (error) {
        return { 
            error: true, 
            message: `Error saving scenarios ${JSON.stringify(error)}`
        }
    }
}


