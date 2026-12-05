import { IsNumber, IsNumberString, IsOptional } from 'class-validator'

export class GetProductsQueryDto {

    @IsOptional()
    @IsNumberString( {}, {message: "El id de la categoría debe ser un número"} )
    category_id? : number


    @IsOptional()
    @IsNumberString( {}, {message: "La cantidad por página debe ser un número"} )
    take? : number


    @IsOptional()
    @IsNumberString( {}, {message: "La cantidad a saltear debe ser un número"} )
    skip? : number

}