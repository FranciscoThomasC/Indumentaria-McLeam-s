import { getStoreCategories } from "@/src/categories";
import { redirect } from "next/navigation";

export default async function Home () {

    const [ firstCategory ] = await getStoreCategories() ;

    // La tienda abre en la primera categoría del menú
    if( firstCategory ) redirect( `/${firstCategory.slug}` ) ;

    return (
        <p className="py-10 text-center text-gray-500">Todavía no hay productos cargados.</p>
    )

}
