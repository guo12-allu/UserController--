import { Module } from '@nestjs/common';
import { UnitService } from './unit.service';
import { UnitController } from './unit.controller';
import { UnitResolver } from './unit.resolver';
import { PrismaService } from 'index';
import { HttpAdapterHost } from '@nestjs/core';
@Module({
  controllers: [UnitController],
  providers: [UnitService, UnitResolver, PrismaService, HttpAdapterHost],
})
export class UnitModule {}
