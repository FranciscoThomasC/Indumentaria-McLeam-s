import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt, IsPositive } from 'class-validator'


export class ReorderCategoriesDto {

    @IsArray( {message: "ids debe ser una lista"} )
    @ArrayNotEmpty( {message: "La lista de categorías no puede estar vacía"} )
    @ArrayUnique( {message: "Una categoría no puede aparecer dos veces"} )
    @IsInt( {each: true, message: "Cada id debe ser un número entero"  } )
    @IsPositive( {each: true, message: "Cada id debe ser positivo"} )
    ids! : number[]

}


