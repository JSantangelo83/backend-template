import { Injectable } from '@nestjs/common';
import { Column, DataSource, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseTypeorm } from '../integrations/databases/typeorm/base.typeorm.js';
import type { User } from './user.js';
import type { UsersRepository } from './users.repository.js';

@Entity('users')
export class UserEntity implements User {
    @PrimaryGeneratedColumn('uuid') id: string;
    @Column() name: string;
    @Column({ unique: true }) email: string;
    @Column({ name: 'password_hash' }) passwordHash: string;
}

@Injectable()
export class UsersTypeormAdapter extends BaseTypeorm<UserEntity> implements UsersRepository {
    constructor(dataSource: DataSource) {
        super(dataSource.getRepository(UserEntity));
    }
}