---
to: src/<%= kebabPlural %>/<%= kebabPlural %>.repository.ts
---
import { BaseRepository } from '../shared/base.repository.js';
import type { <%= Pascal %> } from './<%= kebab %>.js';

export abstract class <%= PascalPlural %>Repository extends BaseRepository<<%= Pascal %>> {}
