// integrations/databases/typeorm/base.typeorm.ts
import type {
  DeepPartial,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import type { BaseRepository } from '../../../shared/base.repository.js';

export interface Mapper<E, T> {
  toDomain(entity: E): T;
}

export abstract class BaseTypeorm<
  E extends ObjectLiteral & { id: string },
  T extends { id: string },
  CreateData extends DeepPartial<E> = DeepPartial<E>,
> implements BaseRepository<T, CreateData> {
  constructor(
    protected readonly repo: Repository<E>,
    protected readonly mapper: Mapper<E, T>,
  ) {}

  async create(data: CreateData) {
    const entity = await this.repo.save(this.repo.create(data));
    return this.mapper.toDomain(entity);
  }
  async findAll() {
    return (await this.repo.find()).map((entity) =>
      this.mapper.toDomain(entity),
    );
  }

  async findOne(id: string) {
    const entity = await this.repo.findOneBy({ id } as FindOptionsWhere<E>);
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async update(id: string, changes: Partial<Omit<T, 'id'>>) {
    const entity = await this.repo.preload({
      id,
      ...changes,
    } as DeepPartial<E>);
    return entity ? this.mapper.toDomain(await this.repo.save(entity)) : null;
  }

  async remove(id: string) {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
