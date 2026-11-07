import ClearCartOnMount from "@/components/cart/ClearCartOnMount";

export default function CheckoutSuccessPage () {

    return(
    
        <main className="max-w-lg mx-auto mt-20 text-center" >

            <ClearCartOnMount/>

            <h1 className="text-2xl font-bold">Thank you for your purchase!</h1>

            <p className="mt-2 text-gray-600">We&apos;re confirming your payment with Mercado Pago. You&apos;ll see it in My Orders shortly.</p>

        </main>
    
    )
}