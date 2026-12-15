---
to: src/<%= kebabPlural %>/<%= kebab %>.typeorm.mapper.ts
---
import type { Mapper } from '../integrations/databases/typeorm/base.typeorm.js';
import type { <%= Pascal %> } from './<%= kebab %>.js';
import type { <%= Pascal %>Entity } from './<%= kebab %>.typeorm.entity.js';

export const <%= Pascal %>TypeormMapper: Mapper<<%= Pascal %>Entity, <%= Pascal %>> = {
  toDomain: (entity) => ({
    id: entity.id,
    name: entity.name,
  }),
};
