---
to: src/<%= kebabPlural %>/dtos/update-<%= kebab %>.dto.ts
---
import { createZodDto } from 'nestjs-zod';
import { update<%= Pascal %>Schema } from '../<%= kebab %>.js';

export class Update<%= Pascal %>Dto extends createZodDto(update<%= Pascal %>Schema) {}
