import { Field, ID, ObjectType, Int } from '@nestjs/graphql';
import { Column as DbColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { KanbanColumn } from './column.entity';

@ObjectType()
@Entity()
export class Task {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @DbColumn()
  title: string;

  @Field({ nullable: true })
  @DbColumn({ nullable: true })
  description?: string;

  @Field(() => Int)
  @DbColumn({ default: 0 })
  order: number;

  @Field(() => KanbanColumn)
  @ManyToOne(() => KanbanColumn, (c) => c.tasks, { onDelete: 'CASCADE' })
  column: KanbanColumn;
}
