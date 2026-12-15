export abstract class BaseRepository<
  T extends { id: string },
  CreateData = Omit<T, 'id'>,
> {
  abstract create(data: CreateData): Promise<T>;
  abstract findAll(): Promise<T[]>;
  abstract findOne(id: string): Promise<T | null>;
  abstract update(
    id: string,
    changes: Partial<Omit<T, 'id'>>,
  ): Promise<T | null>;
  abstract remove(id: string): Promise<boolean>;
}
