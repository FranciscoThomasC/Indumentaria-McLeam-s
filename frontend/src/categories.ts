import { CategoriesResponseSchema, categoryT } from "@/src/schema" ;
import { slugify } from "@/src/utils" ;

export type storeCategoryT = categoryT & { slug : string } ;


// Conectores que van en minúscula, salvo al principio del nombre
const LOWERCASE_WORDS = new Set( ["y", "e", "o", "u", "de", "del", "la", "las", "el", "los", "con", "para"] ) ;

// "chombas Y REMERAS" -> "Chombas y Remeras". Solo para mostrar; la URL usa el slug
export function formatCategoryName ( name : string ) {

    return name
            .split( " " )
            .map( (word, index) => {
                const lower = word.toLowerCase() ;
                if( index > 0 && LOWERCASE_WORDS.has( lower ) ) return lower ;
                return lower.charAt(0).toUpperCase() + lower.slice(1) ;
            } )
            .join( " " )

}


// Categorías en el orden del menú (el que se arma en el admin), cada una con el slug que va en la URL.
// Next no repite este fetch: el menú y la página lo comparten en la misma carga.
export async function getStoreCategories () : Promise<storeCategoryT[]> {

    const response = await fetch( `${process.env.API_URL}/categories` ) ;

    if( !response.ok ) throw new Error( "No se pudieron cargar las categorías" ) ;

    const categories = CategoriesResponseSchema.parse( await response.json() ) ;

    return categories.map( (category) => ({ ...category, slug: slugify( category.name ) }) ) ;

}
