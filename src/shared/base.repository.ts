export abstract class BaseRepository<T extends { id: string }> {
  abstract create(data: Omit<T, 'id'>): Promise<T>;
  abstract findAll(): Promise<T[]>;
  abstract findOne(id: string): Promise<T | null>;
  abstract update(
    id: string,
    changes: Partial<Omit<T, 'id'>>,
  ): Promise<T | null>;
  abstract remove(id: string): Promise<boolean>;
}
