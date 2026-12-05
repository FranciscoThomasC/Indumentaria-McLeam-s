import { BadRequestException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { EntityManager, FindManyOptions, Repository } from 'typeorm';

@Injectable()
export class CategoriesService {

  constructor(

    @InjectRepository( Category )
    private readonly categoryRepository$ : Repository<Category>

  ) {}


  create(createCategoryDto: CreateCategoryDto) {

   const newCategory = new Category() ;
   
   newCategory.name = createCategoryDto.name ;

   return this.categoryRepository$.save( newCategory )

  }


  findAll() {
    return this.categoryRepository$
      .createQueryBuilder( "category" )
      .orderBy( "COALESCE(category.displayOrder, category.id)", "ASC" )
      .addOrderBy( "category.id", "ASC" )
      .getMany()
  }



  findAllAndLength () {
    return this.categoryRepository$
      .createQueryBuilder( "category" )
      .orderBy( "COALESCE(category.displayOrder, category.id)", "ASC" )
      .addOrderBy( "category.id", "ASC" )
      .getManyAndCount()
  }


  async findOne(id: number , products? : string ) {

    /*
    const optionsProductsEager : FindManyOptions<Category> = {
      where: {id: id}
    }

    if( products === "true" ) {
      optionsProductsEager.relations = {products: true }

      optionsProductsEager.order = {
        products: {
          id: "ASC"
        }
      }

    }
    */


    if( products === "true" ) {

      const categoryFiltered = await this.categoryRepository$
        .createQueryBuilder("categ")
        .leftJoinAndSelect("categ.products", "products", "products.isActive = :isActive", {isActive: true})
        .where('categ.id = :id', {id})
        .orderBy('products.id', "ASC")
        .getOne()
      ;

      if( !categoryFiltered ) throw new NotFoundException( "La categoría no existe" ) ;

      return categoryFiltered

    }

    const category = await this.categoryRepository$.findOne( {where: {id}} ) ;

    if( !category )  throw new NotFoundException( "La categoría no existe" )  //404 ; 

    return category    

  }


  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    
    const category = await this.findOne( id ) ;

    category.name = updateCategoryDto.name


    return await this.categoryRepository$.save( category )

  }


  async remove(id: number) {
    
    const category = await this.findOne( id ) ;

    await this.categoryRepository$.remove( category )

    return `Categoría #${id} eliminada`

  }


  async reorder ( ids : number[] ) {

    const categories = await this.categoryRepository$.find( {select: {id: true}} )


    const includesEveryCategory = ids.length === categories.length  &&  categories.every( (category) => ids.includes( category.id ) ) ;


    if( !includesEveryCategory ) throw new BadRequestException( "El nuevo orden debe incluir cada categoría exactamente una vez" ) ;



    await this.categoryRepository$.manager.transaction( async ( entityManager : EntityManager ) => {

      for( const [index, id] of ids.entries() ) {

        await entityManager.update( Category, {id }, {displayOrder: index + 1 }  )

      }

    } )

    return {message: "Orden de categorías actualizado"}

  }


}
