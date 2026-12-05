import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Request, Response } from "express";
import { QueryFailedError } from "typeorm";
import { errorResponseI } from "../types/exeptions-filter-errors.types";


// Códigos de error de Postgres que son culpa del pedido, no del server
const PG_UNIQUE_VIOLATION = "23505" ;        // valor duplicado en una columna unique (ej: email)
const PG_FOREIGN_KEY_VIOLATION = "23503" ;   // borrar algo que otros registros usan (ej: categoría con productos)


type resolvedErrorT = {
    status : number ;
    message : string | object
}


@Catch()
export class AllExeptionsFilter implements ExceptionFilter {

    private readonly logger = new Logger( AllExeptionsFilter.name ) ;


    catch(exception: unknown, host: ArgumentsHost) {

        const context = host.switchToHttp() ;

        const response = context.getResponse<Response>() ;

        const request = context.getRequest<Request>() ;


        const { status, message } = this.resolveError( exception ) ;


        const route = `${request.method} ${request.url}` ;

        if( status >= 500 ) {

            this.logger.error( route, (exception as Error)?.stack ) ;

        } else {

            this.logger.warn( `${route} -> ${status} ${(exception as Error)?.message ?? ""}` ) ;

        }


        const errorResponse : errorResponseI = {
            statusCode: status,
            path: request.url,
            timestamp: new Date().toISOString(),
            message
        }

        response.status( status ).json( errorResponse )

    }


    private resolveError( exception : unknown ) : resolvedErrorT {

        if( exception instanceof HttpException ) {

            return { status: exception.getStatus(), message: exception.getResponse() }

        }


        if( exception instanceof QueryFailedError ) {

            const code = ( exception.driverError as Error & { code?: string } ).code ;

            if( code === PG_UNIQUE_VIOLATION ) {

                return this.buildError( HttpStatus.CONFLICT, "Ya existe un registro con ese valor", "Conflict" )

            }

            if( code === PG_FOREIGN_KEY_VIOLATION ) {

                return this.buildError( HttpStatus.CONFLICT, "La operación entra en conflicto con registros relacionados", "Conflict" )

            }

        }


        return this.buildError( HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor", "Internal Server Error" )

    }


    // Misma forma que devuelve exception.getResponse() en los errores de Nest
    private buildError( status : number, message : string, error : string ) : resolvedErrorT {

        return { status, message: { statusCode: status, message, error } }

    }

}
