import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { categoryIdProductSchema, descriptionProductSchema, imagesProductSchema, inventoryProductSchema, isActiveProductSchema, priceProductSchema, productNameSchema } from "../schemas/products.schema"
import { Category } from "src/categories/entities/category.entity"


@Entity( "productos" )
export class Product {

    @PrimaryGeneratedColumn()
    id!:number

    @Column( {...productNameSchema, name: "nombre"} )
    name! : string


    @Column( {...imagesProductSchema, name: "imagenes"} )
    images! : string[]


    @Column( {...descriptionProductSchema, name: "descripcion"} )
    description! : string | null


    @Column( {...priceProductSchema, name: "precio"} )
    price! : number


    @Column( {...inventoryProductSchema, name: "stock"} )
    inventory! : number


    @Column( {...isActiveProductSchema, name: "activo"} )
    isActive! : boolean


    @ManyToOne( () => Category )
    @JoinColumn( {name: "categoria_id"} )
    category! : Category


    @Column( {...categoryIdProductSchema, name: "categoria_id"} )
    categoryId! : number


}
