"use server"

import { revalidatePath } from "next/cache";
import { ErrorResponseSchema } from "@/src/schema";

type reorderResultT = {
    errors : string[]
    success : string
}


export async function reorderCategories ( ids : number[], accessToken : string | null ) {


    const request = await fetch( 
        `${process.env.API_URL}/categories/reorder`
        , 
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                ...( accessToken ? {Authorization: `Bearer ${accessToken}`} : {} )
            },
            body: JSON.stringify( {ids} )
        } 
    )


    const response = await request.json()


    if( !request.ok ) {

        const errors = ErrorResponseSchema.safeParse( response ) ;

        if( !errors.success ) {
            return {
                errors: [ "No se pudo guardar el nuevo orden" ], success: ""
            }
        }

        const messages = errors.data.message.message ;


        return {
            errors: Array.isArray(messages) ? messages : [messages] ,
            success: ""
        }
    }
    
    // Para que MainNav y los demás menús vuelvan a leer las categorías con el orden nuevo
    revalidatePath( "/", "layout" )


    return {
        errors: [],
        success: "Orden de categorías guardado"
    }

}
