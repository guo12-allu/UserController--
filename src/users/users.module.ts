import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UsersResolver } from './users.resolver';
import { PrismaService } from 'index';

@Module({
  providers: [UsersService, UsersResolver, PrismaService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
