import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { cupon_TransactionSchema, date_TransactionSchema, discount_TransactionSchema, mercadoPagoPaymentId_TransactionSchema, mercadoPagoPreferenceId_TransactionSchema, status_TransactionSchema, total_TransactionsSchema, user_TransactionSchema } from "../schemas/transaction.schema";
import { priceAtTransactionDate_TransactionContentsSchema, quantity_TransactionContentsSchema } from "../schemas/transaction-contents.schema";
import { Product } from "src/products/entities/product.entity";
import { User } from "src/users/entities/user.entity";
import { TransactionStatusEnum } from "../types/transaction-status.type";

@Entity( "transacciones" )
export class Transaction {

    @PrimaryGeneratedColumn()
    id! : number

    @ManyToOne( () => User, user_TransactionSchema )
    @JoinColumn( {name: 'usuario_id'} )
    user! : User

    @Column( {name: 'usuario_id'} )
    userId! : string

    @Column( {...total_TransactionsSchema, name: "total"} )
    total! : number

    @Column( {...cupon_TransactionSchema, name: "cupon"} )
    cupon! : string ;

    @Column( {...discount_TransactionSchema, name: "descuento"} )
    discount! : number


    @Column( {...status_TransactionSchema, name: "estado"} )
    status! : TransactionStatusEnum

    @Column( {...mercadoPagoPreferenceId_TransactionSchema, name: "mp_preferencia_id"} )
    mercadoPagoPreferenceId! : string | null

    @Column( {...mercadoPagoPaymentId_TransactionSchema, name: "mp_pago_id"} )
    mercadoPagoPaymentId! : string | null


    @Column( {...date_TransactionSchema, name: "fecha"} )
    transactionDate! : Date

    @OneToMany( () => TransactionContents, ( transactionContents ) => transactionContents.transaction )
    contents! : TransactionContents[]
}


@Entity( "detalles_transaccion" )
export class TransactionContents {

    @PrimaryGeneratedColumn()
    id! : number

    @Column( {...quantity_TransactionContentsSchema, name: "cantidad"} )
    quantity! : number

    @Column( {...priceAtTransactionDate_TransactionContentsSchema, name: "precio_unitario"} )
    priceAtTransactionDate! : number

    @ManyToOne( () => Product, ( product ) => product.id , {cascade: true})
    @JoinColumn( {name: "producto_id"} )
    product! : Product

    @ManyToOne( () => Transaction , ( transaction ) => transaction.contents, {cascade: true} )
    @JoinColumn( {name: "transaccion_id"} )
    transaction! : Transaction

}
