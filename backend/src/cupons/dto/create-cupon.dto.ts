import { IsDateString, IsInt, IsNotEmpty, Max, Min } from "class-validator";

export class CreateCuponDto {

    @IsNotEmpty( {message: "El nombre del cupón es obligatorio"} )
    name! : string

    @IsNotEmpty( {message: "El porcentaje de descuento es obligatorio"} )
    @IsInt( {message: "El porcentaje de descuento debe estar entre 1 y 100"} )
    @Max( 100, {message: "El porcentaje de descuento máximo es 100"} )
    @Min( 1, {message: "El porcentaje de descuento mínimo es 1"} )
    porcentage! : number


    @IsNotEmpty( {message: "La fecha es obligatoria" } )
    @IsDateString( {}, {message: "Fecha inválida"} )
    expirationDate! : Date

}
