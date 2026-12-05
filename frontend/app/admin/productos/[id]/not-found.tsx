import Heading from "@/components/ui/Heading";
import Link from "next/link";

export default function NotFound () {

    return(
    
        <main className="text-center" >
            
            <Heading>
                Producto no encontrado
            </Heading>

            <p>
                Podés volver a {' '}
                    <Link className="bg-lime-400" href="/admin/productos?pagina=1" >
                        Productos
                    </Link>  
            </p>
        
        </main>
    
    )
}