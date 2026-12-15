---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.module.ts
---
import { Module } from '@nestjs/common';
import { <%= PascalPlural %>Controller } from './<%= kebabPlural %>.controller.js';
import { <%= PascalPlural %>Policy } from './<%= kebabPlural %>.policy.js';
import { <%= PascalPlural %>Service } from './<%= kebabPlural %>.service.js';

@Module({
  controllers: [<%= PascalPlural %>Controller],
  providers: [<%= PascalPlural %>Service, <%= PascalPlural %>Policy],
  exports: [<%= PascalPlural %>Service],
})
export class <%= PascalPlural %>Module {}
