import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateProductDto {

    @IsNotEmpty( {message: "El nombre del producto es obligatorio"} )
    @IsString( {message: "El valor no es válido"} )
    name! : string ;

    @IsNotEmpty( {message: "El precio es obligatorio"} )
    @IsNumber({maxDecimalPlaces: 2}, {message: "El precio no es válido"})
    @Type( () => Number )
    price! : number ;

    @IsNotEmpty( {message: "El stock del producto es obligatorio"} )
    @IsNumber( {maxDecimalPlaces: 0}, {message: "El stock no es válido"} )
    @Type( () => Number )
    inventory! : number;

    @IsNotEmpty( {message: "La categoría es obligatoria"} )
    @IsInt( {message: "La categoría no es válida"} )
    @Type( () => Number )
    categoryId! : number ;

    @IsOptional()
    @IsArray( {message: "Las imágenes deben ser una lista"} )
    @ArrayMaxSize( 3, {message: "Podés subir hasta 3 imágenes"} )
    @IsString( {each: true, message: "Cada imagen debe ser una URL válida"} )
    images? : string[]

    @IsOptional()
    @IsString( {message: "La descripción no es válida"} )
    @MaxLength( 90, {message: "La descripción no puede superar los 90 caracteres"} )
    description? : string

}
