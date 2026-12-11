import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersRepository } from '../users/users.repository.js';
import { UserEntity, UsersTypeormAdapter } from '../users/users.typeorm.adapter.js';

@Global()
@Module({
    imports: [TypeOrmModule.forFeature([UserEntity])],
    providers: [{ provide: UsersRepository, useClass: UsersTypeormAdapter }],
    exports: [UsersRepository],
})
export class TypeormAdaptersModule { }