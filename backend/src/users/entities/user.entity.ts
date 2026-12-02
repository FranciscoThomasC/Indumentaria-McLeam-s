import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm"
import { celUserSchema, emailUserSchema, hashedRefreshTokenUserSchema, nameUserSchema, passwordUserSchema, roleUserSchema } from "../schemas/user.schema"
import { Exclude } from "class-transformer"
import { Transaction } from "src/transactions/entities/transaction.entity"
import { RoleEnum } from "src/common/types/role.types"

// Nombres de tabla y columnas en español (lo que se ve en la DB); las propiedades y el JSON de la API siguen en inglés
@Entity("usuarios")
export class User {

    @PrimaryGeneratedColumn("uuid")
    id! : string


    @Column( {...emailUserSchema, name: "correo"} )
    email! : string


    @Column( {...passwordUserSchema, name: "contrasena"} )
    @Exclude()
    password! : string


    @Column( {...nameUserSchema, name: "nombre"} )
    name! : string


    @Column( {...roleUserSchema, name: "rol"} )
    role! : RoleEnum


    @Column( {...celUserSchema, name: "celular"} )
    cel! : string | null


    @Column( {...hashedRefreshTokenUserSchema, name: "hash_refresh_token"} )
    @Exclude()
    hashedRefreshToken! : string | null


    @CreateDateColumn( {name: "creado_en"} )
    createdAt! : Date


    @UpdateDateColumn( {name: "actualizado_en"} )
    updatedAt! : Date


    @OneToMany( () => Transaction, (transaction) => transaction.user )
    transactions! : Transaction[]


    constructor( partial : Partial<User> ) {

        Object.assign( this, partial )

    }

}
