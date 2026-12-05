import CategoryFilter from "@/components/products/CategoryFilter";
import ProductsTable from "@/components/products/ProductsTable";
import Pagination from "@/components/ui/Pagination";
import { CategoriesResponseSchema, ProductsResponseSchema } from "@/src/schema";
import { isValidPage } from "@/src/utils";
import Link from "next/link";
import { redirect } from "next/navigation";

type productsSearchParamsT = Promise< {pagina? : string, categoria? : string} >

type searchParamsT = {
    searchParams : productsSearchParamsT
}

const PRODUCTS_PER_PAGE = 5 as const ;


async function getAllProducts ( take : number, skip : number, categoryId : number | null ) {

    const query = new URLSearchParams( { take: String(take), skip: String(skip) } ) ;

    if( categoryId ) query.set( "category_id", String(categoryId) ) ;

    const req = await fetch( `${process.env.API_URL}/products/length?${query}` ) ;

    const response = await req.json() ;

    return ProductsResponseSchema.parse( response ) ;
}


async function getCategories () {

    const req = await fetch( `${process.env.API_URL}/categories` ) ;

    if( !req.ok ) throw new Error( "No se pudieron cargar las categorías" ) ;

    return CategoriesResponseSchema.parse( await req.json() ) ;
}


export default async function ProductsPage ( {searchParams} : searchParamsT ) {

    const { pagina, categoria } = await searchParams ;

    const page = Number( pagina ) ;

    // categoria es el id de la categoría; sin el parámetro se muestran todas
    const categoryId = categoria ? Number( categoria ) : null ;

    if( categoryId !== null && !isValidPage( categoryId ) ) redirect( "/admin/productos?pagina=1" ) ;

    // Filtros que viajan en la URL; la paginación los conserva
    const filters : Record<string, string> = categoryId ? { categoria: String(categoryId) } : {} ;

    const firstPageUrl = `/admin/productos?${ new URLSearchParams( { ...filters, pagina: "1" } ) }` ;

    if( !isValidPage( page ) ) redirect( firstPageUrl ) ;


    const skip = ( page - 1 ) * PRODUCTS_PER_PAGE ;

    const [ categories, { products, total } ] = await Promise.all( [
        getCategories(),
        getAllProducts( PRODUCTS_PER_PAGE, skip, categoryId )
    ] ) ;

    // Si la categoría ya no existe (por ejemplo, la borraron) se vuelve a la lista completa
    const selectedCategory = categories.find( (category) => category.id === categoryId ) ;

    if( categoryId !== null && !selectedCategory ) redirect( "/admin/productos?pagina=1" ) ;


    const totalPages = Math.ceil( total / PRODUCTS_PER_PAGE ) ;

    // Con 0 productos totalPages es 0: sin el primer chequeo, pagina=1 se redirige a sí misma en loop
    if( totalPages > 0 && page > totalPages ) redirect( firstPageUrl ) ;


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

            <div className="flex justify-between items-center my-4 px-2">

                <CategoryFilter categories={categories} selectedId={categoryId} />

                <p className="text-sm text-gray-500">
                    {total} {total === 1 ? "producto" : "productos"}
                </p>

            </div>

            {
                products.length
                    ? ( <ProductsTable products={products} /> )
                    : (
                        <p className="py-10 text-center text-gray-500">
                            { selectedCategory ? `No hay productos en ${selectedCategory.name}.` : "Todavía no hay productos." }
                        </p>
                    )
            }

            <Pagination
                currentPage={page}
                totalPages={totalPages}
                baseUrl="/admin/productos"
                params={filters}
            />

        </section>

    )
}