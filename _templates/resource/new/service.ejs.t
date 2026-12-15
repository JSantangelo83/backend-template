---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.service.ts
---
import { Injectable, NotFoundException } from '@nestjs/common';
import type { Create<%= Pascal %>Input, Update<%= Pascal %>Input } from './<%= kebab %>.js';
import { <%= PascalPlural %>Repository } from './<%= kebabPlural %>.repository.js';

@Injectable()
export class <%= PascalPlural %>Service {
  constructor(private <%= camelPlural %>Repository: <%= PascalPlural %>Repository) {}

  create(input: Create<%= Pascal %>Input) {
    return this.<%= camelPlural %>Repository.create(input);
  }

  findAll() {
    return this.<%= camelPlural %>Repository.findAll();
  }

  async findOne(id: string) {
    const <%= camel %> = await this.<%= camelPlural %>Repository.findOne(id);
    if (!<%= camel %>) throw new NotFoundException(`<%= Pascal %> ${id} not found`);
    return <%= camel %>;
  }

  async update(id: string, changes: Update<%= Pascal %>Input) {
    const <%= camel %> = await this.<%= camelPlural %>Repository.update(id, changes);
    if (!<%= camel %>) throw new NotFoundException(`<%= Pascal %> ${id} not found`);
    return <%= camel %>;
  }

  async remove(id: string) {
    const removed = await this.<%= camelPlural %>Repository.remove(id);
    if (!removed) throw new NotFoundException(`<%= Pascal %> ${id} not found`);
  }
}
