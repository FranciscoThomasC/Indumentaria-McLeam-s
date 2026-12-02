import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, UnauthorizedException } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import * as crypto from 'crypto';
import { Auth } from 'src/common/decorators/auth.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { CreateTransactionDto } from 'src/transactions/dto/create-transaction.dto';
import { TransactionsService } from 'src/transactions/transactions.service';
import { ConfigService } from '@nestjs/config';

@Controller('payments')
export class PaymentsController {


  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly transactionService : TransactionsService,
    private readonly configService : ConfigService
  ) {}


  @Auth()
  @Post('preference')
  async createPreference(
    @CurrentUser('sub') userId : string, @Body() CreateTransactionDto : CreateTransactionDto
  ) {

    const transaction = await this.transactionService.create( CreateTransactionDto, userId ) ;

    const preference = await this.paymentsService.createPreference( transaction ) ;


    await this.transactionService.setPreferenceId( transaction.id, preference.id!)


    return {
      initPoint: preference.init_point
    }

  }


  @Public()
  @Post('webhook')
  async handleWebhook(
    @Body() body : Record<string, unknown>,
    @Headers('x-signature') xSignature : string,
    @Headers('x-request-id') xRequestId : string
  ) {

    const data = body?.data as {id : string } | undefined ;

    const paymentId = data?.id ;


    if( !paymentId ) return {recieved: true} ;


    this.verifySignature( paymentId, xRequestId, xSignature ) ;


    const payment = await this.paymentsService.getPayment( paymentId ) ;


    const transactionId = Number( payment.external_reference ) ;


    if( payment.status === 'approved' ) {

      await this.transactionService.marksApproved( transactionId, paymentId ) ;

    }
    else if( payment.status === 'rejected' || payment.status === 'cancelled' ) {

      await this.transactionService.markAsRejected( transactionId, paymentId ) ;

    }

    return {
      received: true
    }

  }


  private verifySignature( dataId : string, xRequestId : string, xSignature : string ) {

    const secret = this.configService.get<string>('MERCADO_PAGO_WEBHOOK_SECRET') ;


    if( !secret || !xSignature ) throw new UnauthorizedException("Falta la firma del webhook") ;


    const parts = xSignature.split(',').reduce< Record< string, string > >( (acc, part) => {

      const [ key, value ] = part.split('=') ;

      acc[key.trim() ] = value?.trim() ;

      return acc

    }, {} )


    const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`

    const expectHash = crypto.createHmac( 'sha256', secret ).update( manifest ).digest('hex')


    if( expectHash !== parts.v1 ) throw new UnauthorizedException('Firma del webhook inválida') ;

  }


}
