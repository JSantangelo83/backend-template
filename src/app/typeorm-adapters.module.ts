import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersRepository } from '../users/users.repository.js';
import { UsersTypeormAdapter } from '../users/users.typeorm.adapter.js';
import { UserEntity } from '../users/user.typeorm.entity.js';
// hygen:imports

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      // hygen:entities
    ]),
  ],
  providers: [
    { provide: UsersRepository, useClass: UsersTypeormAdapter },
    // hygen:providers
  ],
  exports: [
    UsersRepository,
    // hygen:exports
  ],
})
export class TypeormAdaptersModule {}
