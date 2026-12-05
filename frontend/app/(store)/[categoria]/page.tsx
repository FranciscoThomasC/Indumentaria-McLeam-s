import { CategoryWithProductsResponseSchema } from "@/src/schema";
import { getStoreCategories } from "@/src/categories";
import ProductCard from "@/components/products/ProductCard";
import { notFound } from "next/navigation";

type paramsPropT = {
    params: Promise< {categoria : string} >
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

    return CategoryWithProductsResponseSchema.parse( data ) ;

}


export default async function StorePage ( {params} : paramsPropT ) {

    const { categoria } = await params ;

    // La URL lleva el nombre de la categoría en formato slug (ej: /chombas-y-remeras)
    const category = ( await getStoreCategories() ).find( (category) => category.slug === categoria ) ;

    if( !category ) notFound() ;

    const { products } = await getProducts( category.id ) ;

    return(

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" >

            {products.map( (product) => (
                <ProductCard key={product.id} product={ product } />
            ) )}

        </div>

    )
}
