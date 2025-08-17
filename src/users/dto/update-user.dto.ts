import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Length,
} from 'class-validator';

@InputType()
export class UpdateUserDto {
  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  uuid?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @IsPhoneNumber('CN')
  phone?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  age?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  @Length(6, 12)
  password?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  address?: string;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  gender?: string;

  @Field(() => Boolean, { nullable: true })
  @IsBoolean()
  @IsOptional()
  isEnable?: boolean;

  @Field({ nullable: true })
  @IsString()
  @IsOptional()
  username?: string;

  @Field({ nullable: true })
  @IsOptional()
  unitId?: number;

  @Field(() => [Number], { nullable: true })
  @IsArray({ message: 'skillIds 必须是数组' })
  @Type(() => Number)
  @IsInt({ each: true, message: 'skillIds 每个元素必须是整数' }) // 每个元素为整数
  @IsOptional()
  skillIds?: number[];
}
