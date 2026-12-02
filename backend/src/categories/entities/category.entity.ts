import { Product } from "src/products/entities/product.entity"
import { ProductReferenceForCategory } from "src/products/utils/productReferenceForCategory"
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm"
import { displayOrderCategorySchema, nameCategorySchema } from "../schemas/category.schema"

@Entity( "categorias" )
export class Category {

    @PrimaryGeneratedColumn()
    id! : number


    @Column( {...nameCategorySchema, name: "nombre"} )
    name! : string


    @Column( {...displayOrderCategorySchema, name: "orden"} )
    displayOrder! : number | null


    @OneToMany( () => Product, ProductReferenceForCategory, {cascade: true} )
    products! : Product[]

}
