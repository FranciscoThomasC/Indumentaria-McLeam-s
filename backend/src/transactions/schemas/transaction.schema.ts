import { name_CuponsSchema } from "src/cupons/schemas/cupons.schema";
import { ColumnOptions, RelationOptions } from "typeorm";
import { TransactionStatusEnum } from "../types/transaction-status.type";

export const total_TransactionsSchema : ColumnOptions = {

    type: "decimal",

} as const

export const date_TransactionSchema : ColumnOptions = {

    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP(6)"

} as const 

export const cupon_TransactionSchema : ColumnOptions = {
    nullable: true,
    ...name_CuponsSchema

} as const

export const discount_TransactionSchema : ColumnOptions = {

    type: "decimal",
    nullable: true,
    default: 0

} as const

export const user_TransactionSchema : RelationOptions = {

    onDelete: 'CASCADE',
    eager: false

}

export const status_TransactionSchema : ColumnOptions = {

    type: "enum",

    enum: TransactionStatusEnum,

    default: TransactionStatusEnum.PENDING

} as const


export const mercadoPagoPreferenceId_TransactionSchema : ColumnOptions = {

    type: "varchar",
    nullable: true

} as const


export const mercadoPagoPaymentId_TransactionSchema : ColumnOptions = {

    type: "varchar",
    nullable: true

} as const

