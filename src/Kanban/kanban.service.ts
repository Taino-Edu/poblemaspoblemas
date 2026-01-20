import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Board } from './entities/board.entity';
import { KanbanColumn } from './entities/column.entity';
import { Task } from './entities/task.entity';

import { CreateBoardInput } from './inputs/creat-board.input';
import { CreateColumnInput } from './inputs/creat-column.input';
import { CreateTaskInput } from './inputs/creat-task.input';
import { MoveTaskInput } from './inputs/move-task.input';

@Injectable()
export class KanbanService {
  constructor(
    @InjectRepository(Board) private boardsRepo: Repository<Board>,
    @InjectRepository(KanbanColumn) private colsRepo: Repository<KanbanColumn>,
    @InjectRepository(Task) private tasksRepo: Repository<Task>,
  ) {}

  // BOARDS
  createBoard(input: CreateBoardInput) {
    const board = this.boardsRepo.create({ name: input.name });
    return this.boardsRepo.save(board);
  }

  getBoards() {
    return this.boardsRepo.find();
  }

  async getBoard(id: string) {
    const board = await this.boardsRepo.findOne({ where: { id } });
    if (!board) throw new NotFoundException('Board not found');
    return board;
  }

  // COLUMNS
  async createColumn(input: CreateColumnInput) {
    const board = await this.getBoard(input.boardId);
    const col = this.colsRepo.create({ name: input.name, order: input.order, board });
    return this.colsRepo.save(col);
  }

  getColumnsByBoard(boardId: string) {
    return this.colsRepo.find({
      where: { board: { id: boardId } },
      order: { order: 'ASC' },
    });
  }

  // TASKS
  async createTask(input: CreateTaskInput) {
    const col = await this.colsRepo.findOne({ where: { id: input.columnId } });
    if (!col) throw new NotFoundException('Column not found');

    const task = this.tasksRepo.create({
      title: input.title,
      description: input.description,
      order: input.order,
      column: col,
    });

    return this.tasksRepo.save(task);
  }

  getTasksByColumn(columnId: string) {
    return this.tasksRepo.find({
      where: { column: { id: columnId } },
      order: { order: 'ASC' },
    });
  }

  async moveTask(input: MoveTaskInput) {
    const task = await this.tasksRepo.findOne({
      where: { id: input.taskId },
      relations: { column: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    const toCol = await this.colsRepo.findOne({ where: { id: input.toColumnId } });
    if (!toCol) throw new NotFoundException('Target column not found');

    task.column = toCol;
    task.order = input.newOrder;

    return this.tasksRepo.save(task);
  }
}
