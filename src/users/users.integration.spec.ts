// src/users/users.controller.spec.ts
import { randomUUID } from 'node:crypto';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../app/app.module.js';
import { UsersController } from './users.controller.js';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from './users.repository.js';
import { createUserSchema, DEFAULT_ROLES } from './user.js';

describe('UsersController', () => {
  let module: TestingModule;
  let controller: UsersController;
  let dataSource: DataSource;
  let passwordHasher: PasswordHasher;
  let usersRepository: UsersRepository;

  const newUser = {
    name: 'Ana',
    email: 'ana@example.com',
    password: 'supersecret123',
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    controller = module.get(UsersController);
    dataSource = module.get(DataSource);
    passwordHasher = module.get(PasswordHasher);
    usersRepository = module.get(UsersRepository);
    await dataSource.synchronize(true);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE users');
  });

  afterAll(async () => {
    await module.close();
  });

  describe('create', () => {
    it('creates a user', async () => {
      const user = await controller.create(newUser);

      expect(user.id).toBeDefined();
      expect(user.name).toBe(newUser.name);
      expect(user.email).toBe(newUser.email);
    });

    it('does not expose the password or its hash', async () => {
      const user = await controller.create(newUser);

      expect(user).not.toHaveProperty('password');
      expect(user).not.toHaveProperty('passwordHash');
    });

    it('stores a hash, not the plain password', async () => {
      await controller.create(newUser);
      const credentials = await usersRepository.findCredentials(newUser.email);

      expect(credentials).not.toBeNull();
      expect(credentials!.passwordHash).not.toBe(newUser.password);
      expect(
        await passwordHasher.verify(
          newUser.password,
          credentials!.passwordHash,
        ),
      ).toBe(true);
      expect(
        await passwordHasher.verify(
          'wrong-password',
          credentials!.passwordHash,
        ),
      ).toBe(false);
    });
  });

  describe('findAll', () => {
    it('returns all users', async () => {
      await controller.create(newUser);
      await controller.create({ ...newUser, email: 'bob@example.com' });

      const users = await controller.findAll();

      expect(users).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('returns the user', async () => {
      const created = await controller.create(newUser);

      const user = await controller.findOne({ id: created.id });

      expect(user.email).toBe(newUser.email);
    });

    it('throws when the user does not exist', async () => {
      await expect(controller.findOne({ id: randomUUID() })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('updates the user', async () => {
      const created = await controller.create(newUser);

      const updated = await controller.update(
        { id: created.id },
        { name: 'Ana María' },
      );

      expect(updated.name).toBe('Ana María');
      expect(updated.email).toBe(newUser.email);
    });

    it('throws when the user does not exist', async () => {
      await expect(
        controller.update({ id: randomUUID() }, { name: 'x' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes the user', async () => {
      const created = await controller.create(newUser);

      await controller.remove({ id: created.id });

      await expect(controller.findOne({ id: created.id })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws when the user does not exist', async () => {
      await expect(controller.remove({ id: randomUUID() })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('roles', () => {
    it('creates users with no roles', async () => {
      const user = await controller.create(newUser);
      expect(user.roles).toEqual(DEFAULT_ROLES);
    });

    it('ignores roles sent by the client', async () => {
      const input = createUserSchema.parse({ ...newUser, roles: ['admin'] });
      const user = await controller.create(input);
      expect(user.roles).toEqual(DEFAULT_ROLES);
    });
  });
});
