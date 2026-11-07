"use client"

import { useStore } from "@/src/store-zustand/store-zustand";
import { useEffect } from "react";


export default function ClearCartOnMount () {

    const clearOrder = useStore( (state) => state.clearOrder ) ;

    useEffect( () => {

        clearOrder()

    }, [ clearOrder ] )


    return null

}