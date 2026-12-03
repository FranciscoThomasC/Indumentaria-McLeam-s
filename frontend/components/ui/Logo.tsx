import { useId } from "react"


type logoPropsT = {
    asHeading? : boolean    // en el menú es el título de la página (h1); en el pie va sin título

}

// Logo de la bolsa del local (cruz de San Andrés con el círculo), redibujado en SVG para que se vea nítido a cualquier tamaño
export default function Logo( {asHeading = true} : logoPropsT ) {


        // id único por cada logo de la página (menú y pie), para que sus clipPath no se pisen
    const clipId = `mcleams-logo-clip-${ useId().replace( /[^\w-]/g, "" ) }` ;


    const svg = (
        <h1>
            <svg
                viewBox="0 0 240 200"
                className="h-12 w-auto"     // la mitad del alto que tenía el título de texto
                role="img"
                aria-label="Mac Leam's Sweaters"
            >
                <defs>
                    <clipPath id="mcleams-logo-clip">
                        <rect width="240" height="200" rx="10" />
                    </clipPath>
                </defs>

                <g clipPath="url(#mcleams-logo-clip)">

                    <rect width="240" height="200" fill="#24285f" />

                    <path d="M0 0L240 200M240 0L0 200" stroke="#fff" strokeWidth="36" />

                    <circle cx="120" cy="100" r="80" fill="#fff" />

                    {/* textLength fija el ancho de cada línea, así entra en el círculo con cualquier fuente del sistema */}
                    <g fill="#24285f" fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle">
                        <text x="120" y="83" fontSize="40" fontWeight="700" textLength="98" lengthAdjust="spacingAndGlyphs">MAC</text>
                        <text x="120" y="124" fontSize="40" fontWeight="700" textLength="134" lengthAdjust="spacingAndGlyphs">LEAM´S</text>
                        <text x="120" y="153" fontSize="22" textLength="86" lengthAdjust="spacingAndGlyphs">Sweaters</text>
                    </g>

                </g>
            </svg>
        </h1>
    )


    return asHeading ? <h1>{svg}</h1> : svg

}
