import ClearCartOnMount from "@/components/cart/ClearCartOnMount";

export default function CheckoutSuccessPage () {

    return(
    
        <main className="max-w-lg mx-auto mt-20 text-center" >

            <ClearCartOnMount/>

            <h1 className="text-2xl font-bold">¡Gracias por tu compra!</h1>

            <p className="mt-2 text-gray-600">Estamos confirmando tu pago con Mercado Pago. En unos minutos lo vas a ver en Mis pedidos.</p>

        </main>
    
    )
}