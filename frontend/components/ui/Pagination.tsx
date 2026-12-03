import Link from "next/link";

type paginationPropsT = {
    currentPage : number ;
    totalPages : number ;
    baseUrl : string ;
    params? : Record<string, string> 
}


export default function Pagination ( {currentPage, totalPages, baseUrl, params} : paginationPropsT ) {

    const pages = Array.from( {length: totalPages}, ( _ , i ) => i + 1 )

    const pageUrl = ( pageNum : number ) => {

        return `${baseUrl}?${ new URLSearchParams( { ...params, pagina: String(pageNum) } ) }`
    }

    
    const linkClass = "px-4 py-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:z-20 focus:outline-offset-0"


    return(
    
        <nav className="flex justify-center py-10" >
            {
                currentPage > 1 && (
                    <Link href={pageUrl( currentPage - 1 )} className={linkClass} >&laquo;</Link>
                )
            }

            {
                pages.map( (pageNum) => (
                    <Link
                        key={pageNum}
                        href={pageUrl( pageNum )}
                        className={`${currentPage === pageNum && 'font-black'} ${linkClass}`}
                    >
                        {pageNum}
                    </Link>
                ) )
            }

            {
                currentPage < totalPages && (
                    <Link href={pageUrl( currentPage + 1 )} className={linkClass} >&raquo;</Link>
                )
            }
        </nav>

    
    )
}