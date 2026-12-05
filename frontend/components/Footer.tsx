import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import InstagramIcon from "@mui/icons-material/Instagram";
import PlaceIcon from "@mui/icons-material/Place";


// Datos del local que se muestran en el pie: reemplazá los de ejemplo por los reales
const STORE_ADDRESS = "Aquí tu dirección" ;
const WHATSAPP_NUMBER = "5491100000000" ;      // con código de país y área, sin "+", espacios ni guiones
const INSTAGRAM_USER = "tu_usuario" ;
const MAPS_QUERY = "Gral. Martín Güemes 1428, Hurlingham, Buenos Aires" ;


const CONTACT_LINKS = [
    { label: "Escribinos por WhatsApp", href: `https://wa.me/${WHATSAPP_NUMBER}`, Icon: WhatsAppIcon },
    { label: "Seguinos en Instagram", href: `https://www.instagram.com/${INSTAGRAM_USER}`, Icon: InstagramIcon },
    { label: "Cómo llegar", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent( MAPS_QUERY )}`, Icon: PlaceIcon },
] ;


// Mismo diseño que el encabezado (MainNav): fondo, márgenes y nombre del local
export default function Footer () {

    return (

        <footer className="px-10 py-5 bg-gray-700 text-slate-100 flex flex-col md:flex-row justify-between items-center gap-4" >

            <section className="flex items-center gap-6" >

                <h4 className="text-lg font-bold" >McLeam&apos;s Indumentaria</h4>

                <nav aria-label="Contacto y redes" className="flex items-center gap-2" >

                    {CONTACT_LINKS.map( ({label, href, Icon}) => (

                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={label}
                            title={label}
                            className="flex items-center justify-center w-8 h-8 rounded-full border border-slate-400/60 text-slate-300 transition-colors hover:text-slate-100 hover:border-slate-100"
                        >
                            <Icon fontSize="small" />
                        </a>

                    ) )}

                </nav>

            </section>

            <section className="flex flex-col items-center md:items-end gap-1 text-sm text-slate-300" >

                <p>{STORE_ADDRESS}</p>

                <p>© {new Date().getFullYear()} Mac Leam&apos;s Sweaters</p>

            </section>

        </footer>

    )

}
