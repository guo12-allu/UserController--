import { Module } from '@nestjs/common';
import { SkillsService } from './skill.service';
import { SkillController } from './skill.controller';
import { SkillsResolver } from './skill.resolver';
import { PrismaService } from 'index';

@Module({
  controllers: [SkillController],
  providers: [SkillsService, SkillsResolver, PrismaService],
})
export class SkillModule {}
