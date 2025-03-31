import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '../../../lib/authenticate';


export async function POST(request: NextRequest, response: NextResponse) {
  const session = await getSession();
  if(!session) {
    return NextResponse.json(
      {'error': true, 'message': "Error - User not authenticated."}, {status: 403}
    );
  }

  const { api_key, events } = await request.json();
  let endpoint = `${process.env.METRONOME_BASE_API_URL}/v1/ingest`;

  try{
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization" : `Bearer ${api_key}`
      },
      body: JSON.stringify(events)
    });
    const json = await resp.json();
    return NextResponse.json( {
        status: resp.status,
        result : json
    });
  }catch (error) {
    return NextResponse.json(
      { error: true, errorMessage: `Error API Request ${JSON.stringify(error)}`}
    )
  }
}