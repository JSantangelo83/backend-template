---
to: src/<%= kebabPlural %>/<%= kebab %>.typeorm.entity.ts
---
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { <%= Pascal %> } from './<%= kebab %>.js';

@Entity('<%= table %>')
export class <%= Pascal %>Entity implements <%= Pascal %> {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
}
