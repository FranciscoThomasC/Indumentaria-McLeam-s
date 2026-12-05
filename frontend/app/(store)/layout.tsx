import StoreContent from "@/components/cart/CartAside"
import Footer from "@/components/Footer"
import MainNav from "@/components/MainNav"
import ToastNotification from "@/components/ui/ToastNotification"

type childrenProps = Readonly< {children: React.ReactNode} >

export default function RootLayout( {children} : childrenProps ) {

    return (
        // Columna de alto mínimo de pantalla: en páginas cortas el pie queda al fondo,
        // en las largas aparece recién al terminar el contenido (no queda fijo)
        <main className="min-h-screen flex flex-col">

            <MainNav/>

            <section className="flex-1 flex flex-col">

                <StoreContent>
                    {children}
                </StoreContent>

            </section>

            <Footer />

            <ToastNotification/>

        </main>

    )

}