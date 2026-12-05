import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CategoriesModule } from './categories/categories.module';
import { ConfigModule, ConfigService } from "@nestjs/config"
import { TypeOrmModule } from "@nestjs/typeorm"
import { typeOrmConfig } from './config/typeorm.config';
import { ProductsModule } from './products/products.module';
import { TransactionsModule } from './transactions/transactions.module';
import { CuponsModule } from './cupons/cupons.module';
import { S3UploadService } from './s3-upload/s3-upload.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from './auth/guards/role/roles.guard';
import { AuthGuard } from './auth/guards/auth/auth.guard';
import { PaymentsModule } from './payments/payments.module';
import { PaymentsController } from './payments/payments.controller';

@Module({
  imports: [

    ThrottlerModule.forRoot(
      {
      errorMessage: 'Demasiadas solicitudes. Esperá un momento y volvé a intentar.',
      throttlers: [
        {
          name: 'long',
          ttl: 120000,
          limit: 300
        },
        {
          name: 'short',
          ttl: 1000,
          limit: 200   // 100 requests por minuto, generoso para navegación normal
        }
      ]
      }
    ) ,
    
    ConfigModule.forRoot({
      isGlobal: true
    }),

    TypeOrmModule.forRootAsync({
      useFactory: typeOrmConfig,
      inject: [ConfigService]
    })

    ,
  
    CategoriesModule,
  
    ProductsModule,
  
    TransactionsModule,
  
    CuponsModule,
  
    UsersModule,
  
    AuthModule,
  
    PaymentsModule
  
  ],
  controllers: [AppController],
  providers: [
    {provide: APP_GUARD, useClass: ThrottlerGuard}, // 1°
    {provide: APP_GUARD, useClass: AuthGuard},      // 2°
    {provide: APP_GUARD, useClass: RolesGuard },    // 3°
    AppService,
    S3UploadService
  ],
})
export class AppModule {}
