---
inject: true
to: src/app/app.module.ts
before: "// hygen:modules"
skip_if: "<%= PascalPlural %>Module,"
---
    <%= PascalPlural %>Module,
