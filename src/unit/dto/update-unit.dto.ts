import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsArray } from 'class-validator';

@InputType()
export class UpdateUnitDto {
  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  unitCode?: string;

  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  unitName?: string;

  @IsOptional()
  @IsArray()
  @Field(() => [Int], { nullable: true })
  userIds?: number[];
}
