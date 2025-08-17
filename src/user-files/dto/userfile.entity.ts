// src/user-file/entities/user-file.entity.ts
import { ObjectType, Field, Int, ID } from '@nestjs/graphql';
import { GraphQLDateTime } from 'graphql-scalars';

@ObjectType()
export class UserFile {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => Int)
  size: number;

  @Field()
  type: string;

  @Field(() => GraphQLDateTime)
  uploadTime: Date;

  @Field()
  url: string;

  @Field(() => Int)
  userId: number;
}
