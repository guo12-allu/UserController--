import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

@InputType()
export class CreateUnitDto {
  @IsString()
  @IsNotEmpty()
  @Field()
  unitCode: string;

  @IsString()
  @IsNotEmpty()
  @Field()
  unitName: string;

  @IsOptional()
  @IsArray()
  @Field(() => [Int], { nullable: true }) // 明确指定为 Int 数组，且可为空
  userIds?: number[];
}
