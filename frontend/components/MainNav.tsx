import Logo from "./ui/Logo";
import Link from "next/link";
import AuthNavButton from "./ui/AuthNavButton";
import CategoriesOverflowMenu from "./ui/CategoriesOverflowMenu";
import { getStoreCategories } from "@/src/categories";

const VISIBLE_CATEGORIES_COUNT = 5 as const ;

// Conectores que van en minúscula, salvo al principio del nombre
const LOWERCASE_WORDS = new Set( ["y", "e", "o", "u", "de", "del", "la", "las", "el", "los", "con", "para"] ) ;

function formatCategoryName ( name : string ) {

    return name
            .split( " " )
            .map( (word, index) => {
                const lower = word.toLowerCase() ;
                if( index > 0 && LOWERCASE_WORDS.has( lower ) ) return lower ;
                return lower.charAt(0).toUpperCase() + lower.slice(1) ;
            } )
            .join( " " )

}

export default async function MainNav () {

    // El nombre se formatea solo para mostrarlo; el slug de la URL ya sale del nombre original
    const categories = ( await getStoreCategories() ).map( (category) => ({
        ...category,
        name: formatCategoryName( category.name )
    }) )

    const visibleCategories = categories.slice(0, VISIBLE_CATEGORIES_COUNT)

    const overflowCategories = categories.slice(VISIBLE_CATEGORIES_COUNT)

    return (

        <header className="px-10 py-5 bg-gray-700 flex flex-col md:flex-row justify-between" >

            <section className="flex justify-center items-center gap-6" >
                <Logo/>
                <h2 className="text-xs font-semibold text-slate-100" >Aquí tu slogan</h2>
            </section>

            <nav className="flex flex-col md:flex-row gap-2 items-center mt-5 md:mt-0" >

                {visibleCategories.map( (category) => (

                    <Link key={category.id} href={ `/${category.slug}` } className="text-slate-100 hover:text-green-400 font-bold p-2">
                        {category.name}
                    </Link>

                ) )}

                {overflowCategories.length > 0 && (
                    <CategoriesOverflowMenu categories={overflowCategories} />
                )}

                <AuthNavButton/>

            </nav>

        </header>

    )

}
