// src/experience/dto/update-experience.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateExperienceDto } from './create-experience.dto';
import { InputType } from '@nestjs/graphql';
@InputType()
export class UpdateExperienceDto extends PartialType(CreateExperienceDto) {}
