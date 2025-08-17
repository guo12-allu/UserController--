// src/experience/entities/experience.entity.ts
import { Field, ObjectType, ID } from '@nestjs/graphql';
import { User } from 'src/users/model/users.model';

@ObjectType()
export class Experience {
  @Field(() => ID)
  id: number;

  @Field()
  placeName: string;

  @Field()
  address: string;

  @Field()
  startDate: string;

  @Field()
  endDate: string;

  @Field()
  createdAt: Date;

  @Field(() => ID)
  userId: number;

  @Field(() => User, { nullable: true })
  user?: User;
}
