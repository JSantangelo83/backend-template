---
to: src/<%= kebabPlural %>/dtos/<%= kebab %>-id-params.dto.ts
---
import { createZodDto } from 'nestjs-zod';
import { <%= camel %>Schema } from '../<%= kebab %>.js';

export class <%= Pascal %>IdParamsDto extends createZodDto(<%= camel %>Schema.pick({ id: true })) {}
