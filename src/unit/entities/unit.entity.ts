import { ObjectType, Field, ID } from '@nestjs/graphql';
import { User } from 'src/users/model/users.model';

@ObjectType()
export class Unit {
  @Field(() => ID)
  id: number;

  @Field()
  unitCode: string;

  @Field()
  unitName: string;

  @Field(() => [User], { nullable: true })
  users?: User[];
}
