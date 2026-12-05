import { IsNotEmpty } from "class-validator";

export class ApplyCuponDto {

    @IsNotEmpty( {message: "El nombre del cupón es obligatorio"} )
    cupon_name! : string

}