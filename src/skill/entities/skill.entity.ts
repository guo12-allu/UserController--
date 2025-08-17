import { Field, ObjectType, ID } from '@nestjs/graphql';
import { User } from 'src/users/model/users.model';

@ObjectType()
export class Skill {
  @Field(() => ID)
  id: number;

  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field()
  createdAt: Date;

  @Field(() => [User])
  users?: User[];
}
