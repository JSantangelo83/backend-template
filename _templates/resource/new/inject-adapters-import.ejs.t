---
inject: true
to: src/app/typeorm-adapters.module.ts
after: "// hygen:imports"
skip_if: "<%= PascalPlural %>TypeormAdapter }"
---
import { <%= PascalPlural %>Repository } from '../<%= kebabPlural %>/<%= kebabPlural %>.repository.js';
import { <%= PascalPlural %>TypeormAdapter } from '../<%= kebabPlural %>/<%= kebabPlural %>.typeorm.adapter.js';
import { <%= Pascal %>Entity } from '../<%= kebabPlural %>/<%= kebab %>.typeorm.entity.js';
