"use client"

import { usePathname } from "next/navigation"
import { useStore } from "@/src/store-zustand/store-zustand"
import ProductsInCartSection from "./ProductsInCartSection"
import { ShoppingBagIcon } from "@heroicons/react/24/outline"

export default function ShoppingCart () {

    const contents = useStore( (state) => state.contents ) ;

    const pathname = usePathname() ;

    const isOrdersRoute = pathname === "/mi-cuenta/pedidos" ;


    if( isOrdersRoute ) {

        if( contents.length === 0 ) {
            return ( <main>  <p className="text-xl text-center text-gray-900">El carrito está vacío</p></main> ) ;
        }

        return (
            <main className="flex items-center justify-center gap-2 text-gray-900" title="Productos en el carrito">
                <ShoppingBagIcon className="w-8 h-8" />
                <span className="text-md font-bold rounded-full p-2 border border-gray-800">{contents.length}</span>
            </main>
        )
    }


    return (

        <main className="relative">

            <ShoppingBagIcon className="absolute top-1 font-semibold right-4 w-6 h-6 text-gray-700" />

            {
                contents.length === 0
                    ? <p className="text-xl text-center text-gray-900">El carrito está vacío</p>
                    : <ProductsInCartSection />
            }

        </main>

    )

}