import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '../../lib/authenticate';

import { listObjects } from '../../lib/db';

// list all scenarios
export async function GET(request: NextRequest, response: NextResponse) {
  const session = await getSession();
  if(session && session.user){
    const els = await listObjects(session.user.name);
    return NextResponse.json(els);
  } else {
    return NextResponse.json({'error': true, 'message': "Error - User not authenticated."}, {status: 403});
  }
}