import { FileValidator, FileTypeValidator, MaxFileSizeValidator, ParseFileOptions, ParseFilePipe } from "@nestjs/common";
import { IFile } from "@nestjs/common/pipes/file/interfaces";


class ImageSizeValidator extends FileValidator {
    
    isValid( file? : IFile ) : boolean {

        if( !file ) return false ;
        
        return ( file as Express.Multer.File ).size <= (5*1024*1024) 
    
    }

    buildErrorMessage() {
        return `El archivo supera el tamaño máximo de 5 MB`
    }
}


class ImageTypeValidator extends FileValidator {

    isValid ( file? : IFile ) : boolean {

        if( !file ) return false ;

        return /image\/(jpeg|png|jpg)/.test((file as Express.Multer.File).mimetype ?? '');
        
    }

    buildErrorMessage() {
        return `Formato inválido. Solo se aceptan jpeg, png o jpg`
    }

}

export const uploadImageFileOptions = new ParseFilePipe( {

    fileIsRequired: false ,

    validators: [
        new ImageSizeValidator( {} ),
        new ImageTypeValidator({})
        
    ],
   
} )


export const uploadImageFileOptionsRequired = new ParseFilePipe({
    fileIsRequired: true,
    validators: [
        new ImageSizeValidator({}),
        new ImageTypeValidator({})
    ]
})
