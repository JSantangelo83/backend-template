---
to: src/<%= kebabPlural %>/dtos/create-<%= kebab %>.dto.ts
---
import { createZodDto } from 'nestjs-zod';
import { create<%= Pascal %>Schema } from '../<%= kebab %>.js';

export class Create<%= Pascal %>Dto extends createZodDto(create<%= Pascal %>Schema) {}
