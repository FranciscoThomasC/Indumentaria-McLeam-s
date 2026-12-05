import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, ValidateNested } from "class-validator";


export class TransactionContentsDto {

    @IsNotEmpty( {message: "El id del producto es obligatorio"} )
    @IsInt( {message: "El id del producto no es válido"} )
    productId! : number

    @IsNotEmpty( {message: "La cantidad es obligatoria"} )
    @IsInt( {message: "Cantidad inválida"} )
    quantity! : number

    @IsNotEmpty( {message: "El precio es obligatorio"} )
    @IsNumber( {maxDecimalPlaces: 2 }, {message: "Precio inválido"} )
    priceAtTransactionDate! : number
}


export class CreateTransactionDto {

    // id, total, transactionDate, contents

    @IsNotEmpty( {message: "El total es obligatorio"} )
    @IsNumber( {maxDecimalPlaces: 2}, {message: "El total no es válido"} )
    total! : number

    @IsOptional()
    cupon! : string

    @IsArray()
    @ArrayNotEmpty( {message: "El pedido no puede estar vacío"} )
    @ValidateNested()
    @Type( () => TransactionContentsDto )
    contents! : TransactionContentsDto[]
    
}


