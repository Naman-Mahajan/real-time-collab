import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditorGateway } from './editor/editor.gateway';

@Module({
  imports: [
    TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'naman',
  password: 'password',
  database: 'realtime_collab',
  autoLoadEntities: true,
  synchronize: true,
})
],
  controllers: [AppController],
  providers: [AppService, EditorGateway],
})
export class AppModule {}
