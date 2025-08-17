import { Module } from '@nestjs/common';
import { ExperienceService } from './experience.service';
import { ExperienceController } from './experience.controller';
import { ExperienceResolver } from './experience.resolver';
import { PrismaService } from 'index';

@Module({
  providers: [ExperienceService, ExperienceResolver, PrismaService],
  controllers: [ExperienceController],
})
export class ExperienceModule {}
