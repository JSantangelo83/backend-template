---
inject: true
to: src/app/typeorm-adapters.module.ts
before: "// hygen:entities"
skip_if: "<%= Pascal %>Entity,"
---
      <%= Pascal %>Entity,
