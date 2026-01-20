import { Field, ID, InputType, Int } from '@nestjs/graphql';

@InputType()
export class CreateTaskInput {
  @Field(() => ID)
  columnId: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { defaultValue: 0 })
  order: number;
}
