"use client"

import { usePathname } from "next/navigation"
import ShoppingCart from "./ShoppingCart";
import React from "react";

type childrenProps = {
    children : React.ReactNode
}

export default function StoreContent  ( {children} : childrenProps ) {

    const pathname = usePathname() ;

    const isOrdersRoute = pathname === "/mi-cuenta/pedidos" ;

    const isAuthRoute = pathname === "/ingresar" || pathname === "/registro" || pathname === "/mi-cuenta" ; //  👈 nuevo: ingresar/registro no llevan carrito


    if( isAuthRoute ) {

        return (
            <article className="w-full flex-1 pt-10 pb-16 px-10" >
                {children}
            </article>
        )

    }

    
    if( isOrdersRoute ) {

        return(
            <section className="relative w-full flex-1 pt-2 pb-16 px-10">
                
                <article className="absolute top-4 right-10" >

                    <ShoppingCart/>

                </article>
            
                {children}

            </section>
        )

    }



    return (
        
        // Toda la página baja con un solo scroll, así el pie aparece recién al final del contenido
        <section className="flex-1 md:grid md:grid-cols-[minmax(0,1fr)_24rem]" >

            <article className="pt-10 pb-16 px-10" >
                {children}
            </article>

            {/* La columna ocupa todo el alto; el carrito queda pegado arriba mientras se baja la página */}
            {/* Sombra sutil en el borde izquierdo, hacia afuera y hacia adentro (stone-700 = rgb 68 64 60) */}
            <aside className="bg-stone-100 md:shadow-[-6px_0_10px_-6px_rgba(68,64,60,0.35),inset_6px_0_10px_-6px_rgba(68,64,60,0.25)]" >
                <div className="md:sticky md:top-0 md:max-h-screen md:overflow-y-auto pt-10 pb-10 px-5" >
                    <ShoppingCart/>
                </div>
            </aside>

        </section>

    )


}