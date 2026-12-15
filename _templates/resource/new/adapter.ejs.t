---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.typeorm.adapter.ts
---
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTypeorm } from '../integrations/databases/typeorm/base.typeorm.js';
import type { <%= Pascal %> } from './<%= kebab %>.js';
import { <%= Pascal %>Entity } from './<%= kebab %>.typeorm.entity.js';
import { <%= Pascal %>TypeormMapper } from './<%= kebab %>.typeorm.mapper.js';
import type { <%= PascalPlural %>Repository } from './<%= kebabPlural %>.repository.js';

@Injectable()
export class <%= PascalPlural %>TypeormAdapter
  extends BaseTypeorm<<%= Pascal %>Entity, <%= Pascal %>>
  implements <%= PascalPlural %>Repository
{
  constructor(dataSource: DataSource) {
    super(dataSource.getRepository(<%= Pascal %>Entity), <%= Pascal %>TypeormMapper);
  }
}
