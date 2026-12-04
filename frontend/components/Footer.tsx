// Datos del local que se muestran en el pie
const STORE_ADDRESS = "Aquí tu dirección" ;


// Mismo diseño que el encabezado (MainNav): fondo, márgenes y nombre del local con el slogan
export default function Footer () {

    return (

        <footer className="px-10 py-5 bg-gray-700 text-slate-100 flex flex-col md:flex-row justify-between items-center gap-4" >

            <section className="flex items-center gap-6" >

                <h4 className="text-lg font-bold" >McLeam&apos;s Indumentaria</h4>

                <p className="text-xs font-semibold" >Aquí tu slogan</p>

            </section>

            <section className="flex flex-col items-center md:items-end gap-1 text-sm text-slate-300" >

                <p>{STORE_ADDRESS}</p>

                <p>© {new Date().getFullYear()} Mac Leam&apos;s Sweaters</p>

            </section>

        </footer>

    )

}
