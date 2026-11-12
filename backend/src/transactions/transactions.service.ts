import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/products/entities/product.entity';
import { Transaction, TransactionContents } from './entities/transaction.entity';
import { Between, FindManyOptions, FindOptionsWhere, Repository } from 'typeorm';
import { endOfDay, format, isValid, parseISO, startOfDay, subWeeks, startOfWeek } from 'date-fns';
import { CuponsService } from 'src/cupons/cupons.service';
import { JwtPayloadT } from 'src/common/types/jwt.types';
import { RoleEnum } from 'src/common/types/role.types';
import { TransactionStatusEnum } from './types/transaction-status.type';
import { topProductWeekT } from './types/top-product-week.type';


@Injectable()
export class TransactionsService {

  constructor (
    @InjectRepository( Transaction )
    private readonly transactionRepository$ : Repository< Transaction > ,
  
    @InjectRepository( TransactionContents )
    private readonly transactionContentsRepository$ : Repository< TransactionContents > ,

    @InjectRepository( Product )
    private readonly productRepository$ : Repository< Product > ,

    private readonly cuponsService : CuponsService 
  
  ) {}

  errors : string[] = []

  async create(createTransactionDto: CreateTransactionDto, userId : string) {

    let createdTransaction! : Transaction ;
    
    await this.productRepository$.manager.transaction( async ( transactionEntityManager ) => {

      const transaction = new Transaction() ;
      
      transaction.userId = userId ;

      //MP
      transaction.status = TransactionStatusEnum.PENDING ;

      transaction.contents = [];


      const totalPrice = createTransactionDto.contents.reduce( (total, item) => total + (item.quantity * item.priceAtTransactionDate) , 0)

      transaction.total = totalPrice ;

      if( createTransactionDto.cupon ) {

        const cuponResponse = await this.cuponsService.applyCupon( createTransactionDto.cupon )
        
        const discount = ( cuponResponse.cupon.porcentage / 100 ) * totalPrice ;

        transaction.discount = discount ;

        transaction.cupon = cuponResponse.cupon.name ;

        transaction.total -= discount

      }
    
      await transactionEntityManager.save( transaction ) ;
  
      for( const contents of createTransactionDto.contents ) {
  
        const productToBuy = await transactionEntityManager.findOneBy( Product, {id: contents.productId } )
        

        if( !productToBuy ) {
  
          this.errors.push( `The input product #${contents.productId} doen't exist` ) ;
  
          throw new NotFoundException( this.errors ) ;
        }

        
        if( contents.quantity > productToBuy.inventory ) {

          this.errors.push( `The article ${productToBuy.name} exceeds in quantity the available in stock` )

          throw new BadRequestException( this.errors ) ;
        } 
        

        // el stock se descuenta recien cuando Mercado Pago confirma el pago (markAsApproved)

        //productToBuy.inventory -= contents.quantity ;
        

        const transactionContent = new TransactionContents() ;

        transactionContent.priceAtTransactionDate = contents.priceAtTransactionDate ;
        transactionContent.product = productToBuy ;
        transactionContent.quantity = contents.quantity
        transactionContent.transaction = transaction

        await transactionEntityManager.save( transaction ) ;

        await transactionEntityManager.save( transactionContent ) ;

        transaction.contents.push( transactionContent )

      }

      createdTransaction = transaction

    } )

    return createdTransaction

  }


  findAll( transactionDate? : string, requester? : JwtPayloadT ) {
    
    const options : FindManyOptions<Transaction> = {
      relations: {contents: {product: true} },
    }

    const where : FindOptionsWhere<Transaction> = {} ;

    if( requester && requester.role !== RoleEnum.ADMIN ) {
      where.userId = requester.sub
    }

    if( transactionDate ) {
      const formattedDate : Date = parseISO(  transactionDate) ;

      if( !isValid(formattedDate) ) throw new BadRequestException( "Invalid date" ) ;

      const startOfTheDay = startOfDay( formattedDate )

      const endOfTheDay = endOfDay( formattedDate ) ;


      where.transactionDate = Between( startOfTheDay, endOfTheDay );
      

    }

    if( Object.keys( where ).length ) options.where = where

    return this.transactionRepository$.find( options ) ;

  }


  async findOne(id: number, requester : JwtPayloadT) {
    

    const transaction = await this.transactionRepository$.findOne(
      {
        where: {id},
        relations: { contents: {product: true} }
      }
    )

    if( !transaction ) throw new NotFoundException( `Transaction #${id} not founded`) ;


    const isOwner = transaction.userId === requester.sub ;


    const isAdmin = requester.role === RoleEnum.ADMIN ;


    if( !isOwner && !isAdmin ) throw new ForbiddenException( 'Access denied for this transaction' ) ;


    return transaction ;

  }


  async update(id: number, updateTransactionDto: UpdateTransactionDto, requester : JwtPayloadT) {

    const transactionToUpdate = await this.findOne( id, requester ) ;  // ya carga contents y products


    await this.productRepository$.manager.transaction( async ( entityManager ) => {


      if( updateTransactionDto.contents ) {

        for( const content of transactionToUpdate.contents ) {

          const product = await entityManager.findOneBy( Product, {id: content.product.id} ) ;

          if( !product ) {
            
            this.errors.push( `Product #${content.product.id} no longer exists` ) ;
            
            throw new NotFoundException( this.errors ) ;

          }

          product.inventory = product.inventory + content.quantity ;

          await entityManager.save( product ) ;

        }

        await entityManager.remove( TransactionContents, transactionToUpdate.contents ) ;


        const newContentsUpdated : TransactionContents[] = [] ;

        for ( const contentDto of updateTransactionDto.contents ) {

          const product = await entityManager.findOneBy( Product, {id: contentDto.productId } ) ;

          if( !product ) {

            this.errors.push( `Product #${contentDto.productId} doesn't exist` );
            throw new NotFoundException( this.errors )

          }

          if( contentDto.quantity > product.inventory ) {

            this.errors.push( `${product.name} exceeds available stock` ) ;

            throw new BadRequestException( this.errors )

          }

          product.inventory -= contentDto.quantity ;

          await entityManager.save( product ) ;

          
          const newContent = new TransactionContents() ;

          newContent.product = product ;

          newContent.quantity = contentDto.quantity ;

          newContent.priceAtTransactionDate = contentDto.priceAtTransactionDate ;

          newContent.transaction = transactionToUpdate;

          newContentsUpdated.push( newContent ) ;

        }

        await entityManager.save( newContentsUpdated )

        transactionToUpdate.total = updateTransactionDto.contents.reduce(
          ( sum, item ) => sum + (item.quantity*item.priceAtTransactionDate)
        , 0)

      }


      if( updateTransactionDto.total !== undefined && !updateTransactionDto.contents ) {
        transactionToUpdate.total = updateTransactionDto.total
      }

      await entityManager.save( transactionToUpdate ) ;
    } )

    return `Transaction #${id} updated successfully` ;

  }


  async remove(id: number, requester : JwtPayloadT) {
    
    const transaction = await this.findOne( id, requester ) ;

    for( const contents of transaction.contents ) {

      const productToBeRefunded = await this.productRepository$.findOneBy( {id: contents.product.id } ) ;

      if( !productToBeRefunded ) {
        
        this.errors.push( `Currently, the respective product/s doesn't exist for the operation` ) ;
  
        throw new NotFoundException( this.errors ) ;
      }
      
      productToBeRefunded.inventory = productToBeRefunded.inventory + contents.quantity ;

      await this.productRepository$.save( productToBeRefunded ) ;

      
      const transactionContentsToDelete = await this.transactionContentsRepository$.findOneBy( {id: contents.id} ) ;

      if( !transactionContentsToDelete ){
        
        this.errors.push( `The respective contents doesn't exist in the #${transaction.id} transaction` ) ;
  
        throw new NotFoundException( this.errors ) ;
      }

      await this.transactionContentsRepository$.remove( transactionContentsToDelete ) ;

    }

    await this.transactionRepository$.remove( transaction ) ;

    return {message: `#${id} Transaction deleted`}

  }



  async setPreferenceId( transactionId : number, preferenceId : string ) {

    await this.transactionRepository$.update( transactionId, {mercadoPagoPreferenceId: preferenceId } )

  }


  async marksApproved ( transactionId : number, mercadoPagoPaymentId : string ) {

    const transaction = await this.transactionRepository$.findOne(
      {
        where: {id: transactionId },
        relations: {contents: {product: true }}
      }
    ) ;

    if(!transaction) throw new NotFoundException( `Transaction #${transactionId} not founded` );

    if( transaction.status === TransactionStatusEnum.APPROVED ) return transaction ; // Mercado Pago puede reenviar el mismo webhook


    await this.productRepository$.manager.transaction( async (entityManager) => {

      for( const content of transaction.contents ) {

        const product = await entityManager.findOneBy( Product, {id: content.product.id} )


        if( !product || content.quantity > product.inventory ) {

          transaction.status = TransactionStatusEnum.REJECTED ;

          await entityManager.save( transaction )


          throw new BadRequestException( `Not enough stock to approve transaction #${transactionId}` ) ;

        }


        product.inventory -= content.quantity ;

        await entityManager.save(product)

      }

      transaction.status = TransactionStatusEnum.APPROVED ;

      transaction.mercadoPagoPaymentId = mercadoPagoPaymentId ;


      await entityManager.save( transaction )

    } )

    return transaction

  }



  async markAsRejected( transactionId : number, mercadoPagoPaymentId? : string ) {

    const transaction = await this.transactionRepository$.findOneBy( {id: transactionId} ) ;


    if( !transaction ) throw new NotFoundException( `Transaction #${transactionId} not founded` ) ;


    transaction.status = TransactionStatusEnum.REJECTED ;


    if( mercadoPagoPaymentId ) transaction.mercadoPagoPaymentId = mercadoPagoPaymentId ;

    return this.transactionRepository$.save( transaction )

  }


    async findTopProductPerWeek( weeks : number ) {

    // Semana de lunes a domingo en hora argentina (transactionDate se guarda en UTC)
    const weekStartSql = `date_trunc('week', (tx.transactionDate AT TIME ZONE 'UTC') AT TIME ZONE 'America/Argentina/Buenos_Aires')`


    // 1) QueryBuilder: unidades vendidas por semana y por producto (solo APPROVED, últimas N semanas)
    const sales = await this.transactionContentsRepository$
      .createQueryBuilder('contents')
      .innerJoin('contents.transaction', 'tx')
      .innerJoin('contents.product', 'product')
      .select(`to_char(${weekStartSql}, 'YYYY-MM-DD')`, 'weekStart')
      .addSelect('product.id', 'productId')
      .addSelect('product.name', 'productName')
      .addSelect('SUM(contents.quantity)::int', 'units')
      .where('tx.status = :status', { status: TransactionStatusEnum.APPROVED })
      .andWhere(
        `${weekStartSql} >= date_trunc('week', now() AT TIME ZONE 'America/Argentina/Buenos_Aires') - (:weeksBack)::int * interval '1 week'`,
        { weeksBack: weeks - 1 }
      )
      .groupBy(weekStartSql)
      .addGroupBy('product.id')
      .addGroupBy('product.name')
      .getRawMany<{ weekStart : string, productId : number, productName : string, units : number }>()


    // 2) TypeScript: el más vendido de cada semana (si empatan, por nombre) y las semanas sin ventas en null
    // 'en-CA' devuelve la fecha con formato 2026-11-11
    const todayInArgentina = new Date().toLocaleDateString( 'en-CA', { timeZone: 'America/Argentina/Buenos_Aires' } )

    const currentWeekStart = startOfWeek( parseISO( todayInArgentina ), { weekStartsOn: 1 } )

    const topProducts : topProductWeekT[] = []

    for( let i = 0 ; i < weeks ; i++ ) {

      const weekStart = format( subWeeks( currentWeekStart, i ), 'yyyy-MM-dd' )

      const topOfTheWeek = sales
        .filter( (sale) => sale.weekStart === weekStart )
        .sort( (a, b) => b.units - a.units || a.productName.localeCompare( b.productName ) )[0]

      topProducts.push( topOfTheWeek ?? { weekStart, productId: null, productName: null, units: 0 } )

    }

    return topProducts

  }


  


}
