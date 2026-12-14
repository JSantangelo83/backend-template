import type {
  DeepPartial,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import type { BaseRepository } from '../../../shared/base.repository.js';

export abstract class BaseTypeorm<
  T extends ObjectLiteral & { id: string },
> implements BaseRepository<T> {
  constructor(protected readonly repo: Repository<T>) {}

  create(data: Omit<T, 'id'>) {
    return this.repo.save(this.repo.create(data as DeepPartial<T>));
  }

  findAll() {
    return this.repo.find();
  }

  findOne(id: string) {
    return this.repo.findOneBy({ id } as FindOptionsWhere<T>);
  }

  async update(id: string, changes: Partial<Omit<T, 'id'>>) {
    const entity = await this.repo.preload({
      id,
      ...changes,
    } as DeepPartial<T>);
    return entity ? this.repo.save(entity) : null;
  }

  async remove(id: string) {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
