import { categoryT } from "@/src/schema"

type categoryFormPropsT = {
    category? : categoryT
}


export default function CategoryForm ( {category} : categoryFormPropsT ) {

    return (

        <section className="space-y-5">

            <article className="space-y-2">
            
                <label htmlFor="name" className="block text-stone-800 font-semibold">
                    Nombre de la categoría
                </label>


                <input 
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Nombre de la categoría"
                    className="border border-gray-300 w-full p-2"
                    defaultValue={category?.name}
                />

            </article>
        
        </section>

    )

}