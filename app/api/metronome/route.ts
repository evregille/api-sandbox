import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '../../lib/authenticate';

export async function POST(request: NextRequest, response: NextResponse) {
  const session = await getSession();
  if(!session) {
    return NextResponse.json(
      {'error': true, 'message': "Error - User not authenticated."}, {status: 403}
    );
  }

  const { api_key, path, method, requestParams, requestBody ,apiSpec } = await request.json();
  let endpoint = `${process.env.METRONOME_BASE_API_URL}${path}`;

  if(requestParams){
    if(apiSpec.parameters){
      if(apiSpec.parameters.filter(el => el.in === "path").length > 0){
        apiSpec.parameters.filter(el => el.in === "path").forEach(a => {
            endpoint = endpoint.replace(`{${a.name}}`, requestParams[a.name])
        });
      }
      let url = new URL(endpoint)
      if(apiSpec.parameters.filter(el => el.in === "query").length > 0) {
        apiSpec.parameters.filter(el => el.in === "query" && Object.keys(requestParams).indexOf(el.name) !== -1).forEach(a => {
            url.searchParams.append(a.name, requestParams[a.name]);
        });
      }
      endpoint = url.toString()
    }
  }
  try{
    console.log('requestBody', requestBody)
    const resp = await fetch(endpoint, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        "Authorization" : `Bearer ${api_key}`
      },
      body: requestBody ? JSON.stringify(requestBody) : (method.toLowerCase() === 'post') ? "{}" : undefined
    });
    try {
      const json = await resp.json();
      return NextResponse.json( {
          status: resp.status,
          result : json
      });
    }
    catch {
      return NextResponse.json( {
        status: resp.status
      });
    }
    
  }catch (error) {
    return NextResponse.json(
      { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    )
  }
}