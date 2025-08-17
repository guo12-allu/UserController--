import { Field, ObjectType, ID } from '@nestjs/graphql';
import { Experience } from '../../experience/model/experience.model';
import { Skill } from 'src/skill/entities/skill.entity';
import { Unit } from 'src/unit/entities/unit.entity';

@ObjectType()
export class User {
  @Field(() => ID)
  id: number;

  @Field(() => String)
  uuid: string;

  @Field()
  username: string;

  @Field({ nullable: true })
  gender?: string;

  @Field({ nullable: true })
  age?: string;

  @Field(() => Boolean, { nullable: true, defaultValue: true })
  isEnable?: boolean;

  @Field({ nullable: true })
  phone?: string;

  @Field(() => String, { nullable: true })
  address?: string | null;

  @Field(() => [Experience], { nullable: true })
  experiences?: Experience[];

  @Field(() => [Skill], { nullable: true })
  skills?: Skill[];

  @Field(() => Unit, { nullable: true })
  unit?: Unit;
}
