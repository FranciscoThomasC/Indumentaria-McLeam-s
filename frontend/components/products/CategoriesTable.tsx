"use client"

import { useEffect, useState, DragEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"
import { categoryT } from "@/src/schema"
import { useAuthStore } from "@/src/store-zustand/store-auth-zustand"
import { reorderCategories } from "@/actions/reorder-categories-action"


type categoriesTablePropsT = {
    categories : categoryT[]
}


export default function CategoriesTable ( {categories} : categoriesTablePropsT ) {

    const theRouter = useRouter()

    const accessToken = useAuthStore( (state) => state.accessToken )

    const [ orderedCategories, setOrderedCategories ] = useState( categories )

    const [ draggedId, setDraggedId ] = useState< number | null >( null )

    const [ isSaving, setIsSaving ] = useState( false )


    // Cuando el server manda el orden guardado, lo tomamos
    useEffect( () => {
        setOrderedCategories( categories )
    }, [ categories ] )


    const hasChanges = orderedCategories.some( (category, index) => category.id !== categories[index]?.id )


    const handleDragStart = ( event : DragEvent<HTMLTableRowElement>, categoryId : number ) => {

        event.dataTransfer.effectAllowed = "move"

        event.dataTransfer.setData( "text/plain", String( categoryId ) )   // Firefox lo necesita para arrancar el drag

        setDraggedId( categoryId )

    }


    const handleDragOver = ( event : DragEvent<HTMLTableRowElement>, overId : number ) => {

        event.preventDefault()   // permite soltar sobre esta fila

        if( draggedId === null || draggedId === overId ) return

        setOrderedCategories( (current) => {

            const fromIndex = current.findIndex( (category) => category.id === draggedId )

            const toIndex = current.findIndex( (category) => category.id === overId )

            const newOrder = [ ...current ]

            const [ movedCategory ] = newOrder.splice( fromIndex, 1 )

            newOrder.splice( toIndex, 0, movedCategory )

            return newOrder

        } )

    }


    const handleSave = async () => {

        setIsSaving( true )

        const result = await reorderCategories( orderedCategories.map( (category) => category.id ), accessToken )

        setIsSaving( false )

        if( result.errors.length ) {
            result.errors.forEach( (error) => toast.error( error ) )
            return
        }

        toast.success( result.success )

        theRouter.refresh()

    }


    return (

        <main className="px-4 sm:px-6 lg:px-8 mt-10" >

            <section className="flex flex-wrap items-center justify-between gap-3" >

                <p className="text-gray-700" >
                    Arrastrá las filas para elegir el orden de las categorías en los menús
                </p>

                {hasChanges && (
                    <menu className="flex gap-2" >

                        <button
                            type="button"
                            onClick={ () => setOrderedCategories( categories ) }
                            disabled={isSaving}
                            className="rounded bg-gray-200 font-bold py-2 px-4 hover:bg-gray-300 disabled:opacity-50"
                        >
                            Descartar
                        </button>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isSaving}
                            className="rounded bg-lime-400 text-cyan-900 font-bold py-2 px-6 hover:bg-lime-300 disabled:opacity-50"
                        >
                            {isSaving ? "Guardando..." : "Guardar orden"}
                        </button>

                    </menu>
                )}

            </section>

            <section className="mt-8 flow-root" >

                <article className=" -mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">

                    <aside className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8 bg-zinc-50 p-5">

                        <table className="min-w-full bg-zinc-50 divide-y divide-gray-300">

                            <thead>

                                <tr>

                                    <th scope="col" className="w-16 py-3.5 pl-4 pr-3 text-left text-md font-semibold text-gray-900 sm:pl-0" >

                                        Orden
                                    </th>

                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-center text-md font-semibold text-gray-900 sm:pl-0" >

                                        Nombre
                                    </th>

                                    <th scope="col" className="relative w-px whitespace-nowrap py-3.5 pl-3 pr-4 sm:pr-0">
                                       <span className="sr-only">Acciones</span>
                                    </th>

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-gray-200" >

                                {orderedCategories.map( (category, index) => (

                                    <tr
                                        key={category.id}
                                        draggable
                                        onDragStart={ (event) => handleDragStart( event, category.id ) }
                                        onDragOver={ (event) => handleDragOver( event, category.id ) }
                                        onDrop={ (event) => event.preventDefault() }
                                        onDragEnd={ () => setDraggedId( null ) }
                                        className={`cursor-grab active:cursor-grabbing ${ draggedId === category.id ? "opacity-50 bg-lime-50" : "" }`}
                                    >
                                        
                                       <td className="py-2 pl-4 pr-3 text-lg text-gray-500 whitespace-nowrap select-none sm:pl-0" >
                                            <span aria-hidden="true" >⠿</span> {index + 1}
                                        </td>

                                        <td className="py-2 pl-4 pr-3 text-lg text-center font-medium text-gray-900 sm:pl-0" >

                                            {category.name}
                                        </td>

                                        <td className="relative w-px whitespace-nowrap py-4 pl-3 pr-4 text-right text-md font-medium sm:pr-0 bg-amber-100" >

                                            <menu className="flex justify-end items-center" >

                                                <Link
                                                    href={`/admin/categorias/${category.id}/editar`}
                                                    draggable={false}
                                                    className="text-indigo-700 hover:text-indigo-800 rounded-xl px-3 py-1 bg-green-50 text-lg font-semibold"
                                                >
                                                    Editar <span className="sr-only" >{category.name}</span>
                                                </Link>

                                            </menu>

                                        </td>

                                    </tr>

                                ) )}

                            </tbody>

                        </table>

                    </aside>

                </article>

            </section>

        </main>

    )

}
