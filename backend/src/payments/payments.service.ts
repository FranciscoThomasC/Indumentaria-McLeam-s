import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import { Transaction } from 'src/transactions/entities/transaction.entity'

@Injectable()
export class PaymentsService {

  private readonly client! : MercadoPagoConfig ;


  constructor( private readonly configService : ConfigService ) {

    this.client = new MercadoPagoConfig(
      {
        accessToken: this.configService.get<string>("MERCADO_PAGO_ACCESS_TOKEN")!
      }
    )

  }


  async createPreference( transaction : Transaction ) {

    const preferenceClient = new Preference( this.client )


    const backendUrl = this.configService.getOrThrow<string>("BACKEND_URL")
    const siteUrl = this.configService.getOrThrow<string>("SITE_URL")


    const items = transaction.contents.map( (content) => {

      return {
        
        id: String( content.product.id ) ,
        title: content.product.name,
        quantity: content.quantity,
        unit_price: content.priceAtTransactionDate,
        currency_id: "ARS"
      }

    } )

    if( transaction.discount > 0 ) {

      items.push(
        {
          id: `cupon-${transaction.cupon}`,
          title: `Discount coupon ${transaction.cupon}`,
          quantity: 1,
          unit_price: -transaction.discount,
          currency_id: "ARS"
        }
      )
    }


    const capital = preferenceClient.create(
      {
        body: {
          items: items,
          external_reference: String(transaction.id),
          notification_url: `${backendUrl}/payments/webhook`,
          back_urls: {
            success: `${siteUrl}/checkout/success`,
            failure: `${siteUrl}/checkout/failure`,
            pending: `${siteUrl}/checkout/pending`
          }
        }
                  // auto_return: "approved"  <- activalo solo cuando SITE_URL sea una URL publica https (no localhost), ver paso 7

      }
    )

    return capital
  }


  async getPayment ( paymentId : string ) {

    const paymentClient = new Payment(this.client)

    return paymentClient.get( {id: paymentId} )

  }


}
