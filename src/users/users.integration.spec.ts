// src/users/users.controller.spec.ts
import { randomUUID } from 'node:crypto';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../app/app.module.js';
import { verifyPassword } from '../shared/crypto/password.js';
import { UsersController } from './users.controller.js';

describe('UsersController', () => {
  let module: TestingModule;
  let controller: UsersController;
  let dataSource: DataSource;

  const newUser = {
    name: 'Ana',
    email: 'ana@example.com',
    password: 'supersecret123',
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    controller = module.get(UsersController);
    dataSource = module.get(DataSource);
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

    it('stores a hash, not the plain password', async () => {
      const user = await controller.create(newUser);

      expect(user.passwordHash).not.toBe(newUser.password);
      expect(await verifyPassword(newUser.password, user.passwordHash)).toBe(
        true,
      );
      expect(await verifyPassword('wrong-password', user.passwordHash)).toBe(
        false,
      );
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
});
