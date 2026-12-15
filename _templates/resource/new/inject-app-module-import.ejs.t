---
inject: true
to: src/app/app.module.ts
after: "// hygen:imports"
skip_if: "<%= PascalPlural %>Module }"
---
import { <%= PascalPlural %>Module } from '../<%= kebabPlural %>/<%= kebabPlural %>.module.js';
