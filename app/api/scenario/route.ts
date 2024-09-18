import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from "next-auth";
import  authOptions  from '../../lib/configs/auth/authOptions';

import { getObject, deleteObject, putObject } from '../../lib/db';

// fetch scenario
export async function GET(request: NextRequest, response: NextResponse) {
  const session = await getServerSession(authOptions)
  if(session && session.user){
    if(request.nextUrl.searchParams.get('filename')) {
      const els = await getObject(session.user.name, request.nextUrl.searchParams.get('filename'));
      return NextResponse.json(els);
    } else {
      return NextResponse.json(
        {'error': true, 'message': "Error - Missing Scenario Name."}  ,
        {status: 404}  
      );
    }
  } else {
    return NextResponse.json(
      {'error': true, 'message': "Error - User not authenticated."}, {status: 403}
    );
  }
}

// Delete Scenario
export async function DELETE(request: NextRequest, response: NextResponse) {
  const session = await getServerSession(authOptions)
  if(session && session.user){
    if(request.nextUrl.searchParams.get('filename')) {
      const els = await deleteObject(session.user.name, request.nextUrl.searchParams.get('filename'));
      return NextResponse.json(els);
    } else {
      return NextResponse.json(
        {'error': true, 'message': "Error - Missing Scenario Name."}  ,
        {status: 404}  
      );
    }
  } else {
    return NextResponse.json(
      {'error': true, 'message': "Error - User not authenticated."}, {status: 403}
    );
  }
}

// Save Scenario
export async function POST(request: NextRequest, response: NextResponse) {
  const session = await getServerSession(authOptions);
  const scenario = await request.json();
  if(session && session.user){
    if(scenario && scenario.properties && scenario.properties.title && scenario.properties.title.length >0) {
      const els = await putObject(session.user.name, scenario.properties.title, scenario);
      return NextResponse.json(els);
    } else {
      return NextResponse.json(
        {'error': true, 'message': "Error - Missing Scenario Name."}  ,
        {status: 404}  
      );
    }
  } else {
    return NextResponse.json(
      {'error': true, 'message': "Error - User not authenticated."}, {status: 403}
    );
  }
}