import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { expirationDate_CuponSchema, name_CuponsSchema, porcentage_CuponSchema } from "../schemas/cupons.schema";

@Entity( "cupones" )
export class Cupon {

    @PrimaryGeneratedColumn()
    id! : number

    @Column( {...name_CuponsSchema, name: "nombre"} )
    name! : string

    @Column( {...porcentage_CuponSchema, name: "porcentaje"} )
    porcentage! : number

    @Column( {...expirationDate_CuponSchema, name: "fecha_vencimiento"} )
    expirationDate! : Date

}
