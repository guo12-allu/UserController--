import { Controller } from '@nestjs/common';
import { SkillsService } from './skill.service';

@Controller('skill')
export class SkillController {
  constructor(private readonly skillService: SkillsService) {}
}
