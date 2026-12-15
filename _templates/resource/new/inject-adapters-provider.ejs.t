---
inject: true
to: src/app/typeorm-adapters.module.ts
before: "// hygen:providers"
skip_if: "useClass: <%= PascalPlural %>TypeormAdapter"
---
    { provide: <%= PascalPlural %>Repository, useClass: <%= PascalPlural %>TypeormAdapter },
