"use client"

import { submitOrder } from "@/actions/submit-order-actions"
import { useAuthStore } from "@/src/store-zustand/store-auth-zustand";
import { useStore } from "@/src/store-zustand/store-zustand"
import { useActionState, useEffect } from "react"
import { toast } from "react-toastify";


export default function SubmitOrderForm () {

    const total = useStore( (state) => state.total ) ;

    const couponName = useStore( (state) => state.coupon.cupon.name ) ;

    const contents = useStore( (state) => state.contents ) ;

    const clearOrder = useStore( (state) => state.clearOrder ) ;

    const isAuthenticated = useAuthStore( (state) => !!state.accessToken ) ;

    const hasHydrated = useAuthStore( (state) => state.hasHydrated ) ;

    const accessToken = useAuthStore( (state) => state.accessToken )

    const orderFormatContents = contents.map( ( {price, ...item} ) => {
        return {
            ...item,
            priceAtTransactionDate: price
        }
    } )

    const orderFull = {
        total,
        cupon: couponName,
        contents: orderFormatContents
    }


    const submitOrderWithData = submitOrder.bind(null, orderFull, accessToken) ; 

    const [ state, dispatch ] = useActionState( submitOrderWithData , {
        errors: [],
        success: ""
    } )


    useEffect( () => {

        if( state.errors ) {
            state.errors.forEach( (error) => toast.error(error) )
        }


        if( state.success ) {
            toast.success( state.success )
            clearOrder() 
        } ;

    }, [state, clearOrder] )


    return(
    
        <form action={dispatch}>

            <input
                type="submit"
                disabled={ !hasHydrated || !isAuthenticated }
                className="
                    mt-5 w-full bg-indigo-500 hover:bg-indigo-600 text-yellow-100 uppercase
                    font-bold p-3
                "
                value={ isAuthenticated  ?  "Confirmar compra"  :  "Ingresá o registrate para comprar"}
            />

        </form>
    
    )
}