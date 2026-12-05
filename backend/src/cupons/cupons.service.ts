import { BadRequestException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { CreateCuponDto } from './dto/create-cupon.dto';
import { UpdateCuponDto } from './dto/update-cupon.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cupon } from './entities/cupon.entity';
import { endOfDay, isAfter } from 'date-fns';

@Injectable()
export class CuponsService {

  constructor( 
    @InjectRepository( Cupon )
    private readonly cuponRepository$ : Repository<Cupon> 
  ) {}

  errors : string[] = []

  create(createCuponDto: CreateCuponDto) {
    return this.cuponRepository$.save( createCuponDto ) ;
  }

  findAll() {
    return this.cuponRepository$.find()
  }

  async findOne(id: number) {

    const cupon = await this.cuponRepository$.findOneBy( {id} )
    
    if( !cupon ) throw new NotFoundException( `El cupón #${id} no existe` )

    return cupon
  
  }

  async update(id: number, updateCuponDto: UpdateCuponDto) {
    
    const cupon = await this.findOne(id) ;

    cupon.porcentage = updateCuponDto.porcentage

    return await this.cuponRepository$.save( cupon )

  }

  async remove(id: number) {
  
    const cupon = await this.findOne( id ) ;

    await this.cuponRepository$.remove( cupon )

    return `Cupón #${id} eliminado`

  }


  async applyCupon ( cuponName : string ) {

    const cupon = await this.cuponRepository$.findOneBy( {name: cuponName} ) ;


    if( !cupon ) throw new NotFoundException( `El cupón no existe` ) ;


    const currentDate = new Date() 

    const expirationDate = endOfDay( cupon.expirationDate )


    if( isAfter( currentDate, expirationDate ) ) {

      throw new UnprocessableEntityException( 'El cupón está vencido' )

    }

    return {
      message: "Cupón válido",
      cupon: cupon
    }

  } 


}
