import { ArrayNotEmpty, ArrayUnique, IsArray, IsInt, IsPositive } from 'class-validator'


export class ReorderCategoriesDto {

    @IsArray( {message: "ids must be a list"} )
    @ArrayNotEmpty( {message: "The list of categories can not be empty"} )
    @ArrayUnique( {message: "A category can not appear twice"} )
    @IsInt( {each: true, message: "Every id must be a integer"  } )
    @IsPositive( {each: true, message: "Every id must be positive"} )
    ids! : number[]

}


