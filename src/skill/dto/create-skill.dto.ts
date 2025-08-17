import { InputType, Field, ID } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

@InputType()
export class CreateSkillDto {
  @IsString()
  @IsNotEmpty()
  @Field()
  name: string;

  @IsString()
  @IsOptional()
  @Field()
  description: string;

  @IsOptional()
  @IsArray()
  @Field(() => [ID], { nullable: true })
  userIds?: number[];
}
