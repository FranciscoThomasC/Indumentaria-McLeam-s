"use client"

import { useQuery } from "@tanstack/react-query"
import { addDays, format, isSameMonth, parseISO, startOfWeek } from "date-fns"
import { es } from "date-fns/locale"
import { getTopProductsWeekly } from "@/src/api-transactions"
import { useAuthStore } from "@/src/store-zustand/store-auth-zustand"

const WEEKS = 8 as const

// Paleta validada para daltonismo. Orden fijo: el 1er producto que aparece es azul, el 2do naranja...
// Del 9no producto en adelante va gris (nunca se reciclan colores)
const PRODUCT_COLORS = [ "#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948" ]
const OTHER_COLOR = "#898781"

function formatWeekRange ( weekStart : string ) {

    const start = parseISO( weekStart )

    const end = addDays( start, 6 )

    return isSameMonth( start, end )
        ? `${format( start, "d" )} – ${format( end, "d MMM", { locale: es } )}`
        : `${format( start, "d MMM", { locale: es } )} – ${format( end, "d MMM", { locale: es } )}`

}

export default function TopProductsWeeklyChart () {

    const accessToken = useAuthStore( (state) => state.accessToken )

    const { data, isPending, isError } = useQuery({
        queryKey: [ "top-products-weekly", WEEKS, accessToken ],
        queryFn: () => getTopProductsWeekly( WEEKS, accessToken ),
        enabled: !!accessToken
    })

    if( isPending ) return <p className="my-5 text-slate-500">Cargando gráfico...</p>

    if( isError ) return <p className="my-5 text-red-700">No se pudo cargar el gráfico. Probá recargar la página.</p>


    // Un color fijo por producto, en el orden en que aparecen (semana más nueva primero)
    const legend : { id : number, name : string, color : string }[] = []

    for( const week of data ) {

        if( week.productId === null || legend.some( (item) => item.id === week.productId ) ) continue

        legend.push({
            id: week.productId,
            name: week.productName ?? "",
            color: PRODUCT_COLORS[ legend.length ] ?? OTHER_COLOR
        })

    }

    const maxUnits = Math.max( 1, ...data.map( (week) => week.units ) )

    const currentWeekStart = format( startOfWeek( new Date(), { weekStartsOn: 1 } ), "yyyy-MM-dd" )


    return (

        <section className="bg-white rounded-lg shadow-sm p-6 my-5">

            <h2 className="text-xl font-bold text-teal-950">Producto más vendido por semana</h2>

            <p className="mt-1 text-sm text-slate-500">
                Unidades vendidas del producto top de cada semana · últimas {WEEKS} semanas · solo ventas aprobadas
            </p>

            {legend.length > 1 && (
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    {legend.map( (item) => (
                        <li key={item.id} className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            {item.name}
                        </li>
                    ) )}
                </ul>
            )}

            {legend.length === 0 ? (

                <p className="mt-6 text-slate-500">Todavía no hay ventas aprobadas en las últimas {WEEKS} semanas</p>

            ) : (

                <ol className="mt-5 space-y-1">

                    {data.map( (week) => {

                        const weekRange = formatWeekRange( week.weekStart )

                        const product = legend.find( (item) => item.id === week.productId )

                        return (

                            <li
                                key={week.weekStart}
                                title={ product ? `${weekRange}: ${product.name}, ${week.units} unidades vendidas` : `${weekRange}: sin ventas` }
                                className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 rounded-md px-2 py-1.5 hover:bg-slate-50"
                            >

                                <div className="text-sm leading-tight">
                                    <p className="text-slate-700 tabular-nums">{weekRange}</p>
                                    {week.weekStart === currentWeekStart && <p className="text-xs text-slate-500">Esta semana</p>}
                                </div>

                                <div>
                                    <p className={`text-sm ${product ? "text-slate-700" : "text-slate-400"}`}>
                                        {product ? product.name : "Sin ventas"}
                                    </p>

                                    <div className="mt-1 flex h-4 items-center gap-2">
                                        {product && (
                                            <>
                                                <span
                                                    className="h-4 rounded-r"
                                                    style={{
                                                        width: `calc((100% - 3rem) * ${week.units / maxUnits})`,
                                                        minWidth: "4px",
                                                        backgroundColor: product.color
                                                    }}
                                                />
                                                <span className="text-sm font-semibold text-slate-900 tabular-nums">
                                                    {week.units}<span className="sr-only"> unidades</span>
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>

                            </li>

                        )

                    } )}

                </ol>

            )}

        </section>

    )

}
