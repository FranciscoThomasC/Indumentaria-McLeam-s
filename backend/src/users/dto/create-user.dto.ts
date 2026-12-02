import { IsEmail, IsString, MinLength, MaxLength, Matches, IsStrongPassword, maxLength } from 'class-validator';
import { passwordRegex } from 'src/common/regex/some-regex';

export class CreateUserDto {

    @IsEmail( {}, {message: "El email no tiene un formato válido"} )
    email! : string 


    @IsString()
    @MinLength( 8, {message: "La contraseña debe tener al menos 8 caracteres"} )
    @MaxLength( 72, {message: "La contraseña es demasiado larga"} )
    @Matches( passwordRegex, {message: "La contraseña debe tener mayúsculas, minúsculas y números"} )
    @IsStrongPassword( {minLength: 8}, {message: "La contraseña debe tener al menos 8 caracteres"} )
    password! : string

    
    @IsString()
    @MinLength(2, {message: 'El nombre debe tener al menos 2 caracteres'})
    @MaxLength(50, {message: 'El nombre es demasiado largo'})
    name !: string;

}
