"use client"

import { ChangeEvent, useTransition } from "react"
import { useRouter } from "next/navigation"
import { categoryT } from "@/src/schema"


type categoryFilterPropsT = {
    categories : categoryT[],
    selectedId : number | null
}

export default function CategoryFilter ( {categories, selectedId} : categoryFilterPropsT ) {

    const router = useRouter() ;

    const [ isPending, startTransition ] = useTransition() ;


    const handleChange = ( event : ChangeEvent<HTMLSelectElement> ) => {

        const { value } = event.target  ;

        // Al cambiar de categoría se vuelve a la página 1. "" = todas
        const url = value ? `/admin/productos?categoria=${value}&pagina=1` : "/admin/productos?pagina=1"


        startTransition( () => router.push( url ) )

    }


    return (

        <label className="flex items-center gap-2 font-semibold text-gray-700">
            Categoría:
            <select
                key={selectedId ?? "todas"}     // se reinicia si la URL cambia por fuera (atrás/adelante)
                defaultValue={selectedId ?? ""}
                onChange={handleChange}
                disabled={isPending}
                className="rounded border border-gray-300 bg-white px-3 py-2 font-normal disabled:opacity-60"
            >
                <option value="">Todas</option>
                {categories.map( (category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                ) )}
            </select>
        </label>

    )

}