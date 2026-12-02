import ProductsTable from "@/components/products/ProductsTable";
import Pagination from "@/components/ui/Pagination";
import { ProductsResponseSchema } from "@/src/schema";
import { isValidPage } from "@/src/utils";
import Link from "next/link";
import { redirect } from "next/navigation";

type paginationT = Promise< {pagina : string} >

type searchParamsT = {
    searchParams : paginationT
}


async function getAllProducts ( take : number, skip : number ) {

    const urlAPI = `${process.env.API_URL}/products/length?take=${take}&skip=${skip}` ;

    const req = await fetch(urlAPI) ;

    const response = await req.json()

    const data = ProductsResponseSchema.parse(response) ;


    return {
        products: data.products ,
        total: data.total
    }
}



export default async function ProductsPage ( {searchParams} : searchParamsT ) {

    const {pagina: page} = await searchParams ;

    if( !isValidPage( +page ) ) redirect( "/admin/productos?pagina=1" )  ; 

    
    const PRODUCTS_PER_PAGE = 5 as const ;
    
    const skip = ( +page - 1 ) * PRODUCTS_PER_PAGE ;
    
    const { products, total } = await getAllProducts( PRODUCTS_PER_PAGE, skip ) ; 


    const totalPages = Math.ceil( total / PRODUCTS_PER_PAGE )


    // Con 0 productos totalPages es 0: sin el primer chequeo, pagina=1 se redirige a sí misma en loop
    if( totalPages > 0 && +page > totalPages ) redirect( "/admin/productos?pagina=1" )  ;


    return(
    
        <section>

            <div className="flex justify-between items-center gap-1 my-2">

                <h1 className="text-xl px-2 underline ">Productos</h1>

                <div className="flex gap-3">

                    <Link
                        href='/admin/categorias'
                        className="rounded text-base bg-sky-200/90 font-bold py-2 px-6 text-sky-800 transition-all duration-300 hover:bg-sky-300/85 hover:shadow-md"    
                    >
                        Editar categorías
                    </Link>

                    <Link
                        href='/admin/categorias/nueva'
                        className="rounded  text-base bg-emerald-200/90 font-bold py-2 px-6 text-teal-800 transition-all duration-300 hover:bg-emerald-300/85 hover:shadow-md"
                    >
                        Agregar categoría
                    </Link>


                    <Link
                        href='/admin/productos/nuevo'
                        className="rounded text-base bg-lime-400 font-bold py-2 px-6 text-cyan-900 transition-all duration-300 hover:bg-lime-400/75 hover:shadow-md"
                    >
                        Agregar producto
                    </Link>

                    


                </div>

            </div>

            <ProductsTable
                products={products}
            />

            <Pagination
                currentPage={+page}
                totalPages={totalPages}
                baseUrl="/admin/productos"
            />

        </section>
    
    )
}