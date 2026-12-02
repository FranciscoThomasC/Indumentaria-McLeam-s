import { NextRequest, NextResponse } from "next/server";

export async function GET ( request : NextRequest ) {

    const authHeader = request.headers.get("authorization") ;

    if( !authHeader ) return NextResponse.json( {message: "No se envió el token"}, {status: 401} ) ;


    const weeks = request.nextUrl.searchParams.get( "weeks" ) ?? "8" ;


    const response = await fetch( 
        `${process.env.API_URL}/transactions/stats/top-products-weekly?weeks=${ encodeURIComponent(weeks) }`
        ,
        {
            headers: {Authorization: authHeader},
            cache: "no-store"
        }
    )

    const data = await response.json();


    return NextResponse.json( data, {status: response.status} )

}