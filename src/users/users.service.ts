import { PasswordHasher } from '@nestjs/authentication';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateUserInput,
  DEFAULT_ROLES,
  Role,
  roleSchema,
  UpdateUserInput,
} from './user.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(
    private usersRepository: UsersRepository,
    private passwordHasher: PasswordHasher,
  ) {}

  async create(input: CreateUserInput) {
    if (await this.usersRepository.findByEmail(input.email)) {
      throw new ConflictException('Email already registered');
    }
    const { password, ...rest } = input;
    const passwordHash = await this.passwordHasher.hash(password);
    return this.usersRepository.create({
      ...rest,
      passwordHash,
      roles: DEFAULT_ROLES,
    });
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

  async assignRoles(id: string, roles: Role[]) {
    const user = await this.usersRepository.update(id, { roles });
    if (!user) throw new NotFoundException();
    return user;
  }
}
