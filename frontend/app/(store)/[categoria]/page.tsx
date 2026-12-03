import { CategoriesResponseSchema, CategoryWithProductsResponseSchema } from "@/src/schema";
import ProductCard from "@/components/products/ProductCard";
import { isValidPage } from "@/src/utils";
import { notFound } from "next/navigation";

type paramsT = Promise< {posicion : string} > ;

type paramsPropT = {
    params: paramsT
}


// La URL usa la posición de la categoría en el menú (1 = la primera), no su id.
// El backend ya devuelve las categorías en el orden que se arma desde el admin.
async function getCategoryIdByPosition ( posicion : string ) {

    const position = Number( posicion ) ;

    if( !isValidPage( position ) ) notFound() ;

    const response = await fetch( `${process.env.API_URL}/categories` ) ;

    if( !response.ok ) throw new Error( "No se pudieron cargar las categorías" ) ;

    const categories = CategoriesResponseSchema.parse( await response.json() ) ;

    const category = categories[ position - 1 ] ;

    if( !category ) notFound() ;

    return category.id ;

}


async function getProducts ( categoryId : number ) {

    const url = `${process.env.API_URL}/categories/${categoryId}?products=true` ;

    const response = await fetch( url, {
        
        next: {
            tags: ["products-by-category"]
        }
    
    } ) ;

    const data = await response.json() ;

    if( !response.ok ) notFound() ;

    const products = CategoryWithProductsResponseSchema.parse( data ) ;
    

    return products ;

}


export default async function StorePage ( {params} : paramsPropT ) {

    const { posicion } = await params ;

    const categoryId = await getCategoryIdByPosition( posicion )

    const data = await getProducts( categoryId )

    const products = await data.products


    return(
    
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" >
            
            {products.map( (product) => (

                <ProductCard
                    key={product.id}
                    product={ product }

                />

            ) )  }

        </div>
    
    )
}
