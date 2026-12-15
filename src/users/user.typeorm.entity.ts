import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import type { User } from './user.js';


@Entity('users')
export class UserEntity implements User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ unique: true }) email: string;
  @Column({ name: 'password_hash' }) passwordHash: string;
}
