import { InputType, Field, Int } from '@nestjs/graphql';
import { IsArray, IsNumber, IsOptional } from 'class-validator';

@InputType()
export class UpdateSkillDto {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => [Int], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  userIds?: number[];
}
