import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserInput, UpdateUserInput } from './user.js';
import { UsersRepository } from './users.repository.js';
import { hashPassword } from '../shared/crypto/password.js';

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) { }

  async create(input: CreateUserInput) {
    const { password, ...rest } = input;
    const passwordHash = await hashPassword(password);
    return this.usersRepository.create({ ...rest, passwordHash });
  }

  findAll() {
    return this.usersRepository.findAll();
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async update(id: string, changes: UpdateUserInput) {
    const user = await this.usersRepository.update(id, changes);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async remove(id: string) {
    const removed = await this.usersRepository.remove(id);
    if (!removed) throw new NotFoundException(`User ${id} not found`);
  }
}
