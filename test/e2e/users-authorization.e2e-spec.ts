import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app/app.module.js';
import UsersSeeder from '../../src/database/typeorm/seeds/users.seeder.js';
import { configuration } from '../../src/shared/config/configuration.js';
import { AppConfigService } from '../../src/shared/config/config.service.js';
import { UsersRepository } from '../../src/users/users.repository.js';
import { PasswordHasher } from '@nestjs/authentication';
import { PasswordHasherMock } from '../mocks/password-hasher.mock.js';

describe('Users authorization (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let usersRepository: UsersRepository;
  let prefix: string;

  let adminToken: string;
  let userToken: string;
  let userId: string;
  let otherId: string;

  const http = () => request(app.getHttpServer());
  const asAdmin = (req: request.Test) =>
    req.set('Authorization', `Bearer ${adminToken}`);
  const asUser = (req: request.Test) =>
    req.set('Authorization', `Bearer ${userToken}`);

  async function signUp(email: string) {
    const { body } = await http()
      .post(`${prefix}/auth/sign-up`)
      .send({ name: 'Someone', email, password: 'supersecret123' })
      .expect(201);
    const user = await usersRepository.findByEmail(email);
    return { token: body.accessToken as string, id: user!.id };
  }

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useClass(PasswordHasherMock)
      .compile();
    app = module.createNestApplication();
    const appConfigService = app.get(AppConfigService);
    prefix = `/${appConfigService.server.apiPrefix}`;
    app.setGlobalPrefix(appConfigService.server.apiPrefix);
    await app.init();

    dataSource = app.get(DataSource);
    usersRepository = app.get(UsersRepository);
    await dataSource.synchronize(true);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE users');

    await new UsersSeeder({ passwordHasher: app.get(PasswordHasher) }).run(
      dataSource,
    );
    const { name, password } = configuration().admin;
    const adminEmail = `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
    const { body } = await http()
      .post(`${prefix}/auth/sign-in`)
      .send({ email: adminEmail, password })
      .expect(200);
    adminToken = body.accessToken;

    ({ token: userToken, id: userId } = await signUp('user@example.com'));
    ({ id: otherId } = await signUp('other@example.com'));
  });

  afterAll(async () => {
    await app.close();
  });

  describe('guest', () => {
    it('cannot access users', async () => {
      await http().get(`${prefix}/users`).expect(401);
    });
  });

  describe('regular user', () => {
    it('cannot list users', async () => {
      await asUser(http().get(`${prefix}/users`)).expect(403);
    });

    it('can view their own account', async () => {
      await asUser(http().get(`${prefix}/users/${userId}`)).expect(200);
    });

    it("cannot view someone else's account", async () => {
      await asUser(http().get(`${prefix}/users/${otherId}`)).expect(403);
    });

    it('can update their own account', async () => {
      await asUser(
        http().patch(`${prefix}/users/${userId}`).send({ name: 'New name' }),
      ).expect(200);
    });

    it("cannot update someone else's account", async () => {
      await asUser(
        http().patch(`${prefix}/users/${otherId}`).send({ name: 'Hacked' }),
      ).expect(403);
    });

    it('cannot create users', async () => {
      await asUser(
        http().post(`${prefix}/users`).send({
          name: 'X',
          email: 'x@example.com',
          password: 'supersecret123',
        }),
      ).expect(403);
    });

    it('cannot delete users', async () => {
      await asUser(http().delete(`${prefix}/users/${otherId}`)).expect(403);
    });

    it('cannot assign roles, not even to themselves', async () => {
      await asUser(
        http()
          .put(`${prefix}/users/${userId}/roles`)
          .send({ roles: ['admin'] }),
      ).expect(403);
    });
  });

  describe('admin', () => {
    it('can list users', async () => {
      const { body } = await asAdmin(http().get(`${prefix}/users`)).expect(200);
      expect(body).toHaveLength(3);
    });

    it("can view anyone's account", async () => {
      await asAdmin(http().get(`${prefix}/users/${otherId}`)).expect(200);
    });

    it('can assign roles', async () => {
      const { body } = await asAdmin(
        http()
          .put(`${prefix}/users/${userId}/roles`)
          .send({ roles: ['user', 'admin'] }),
      ).expect(200);
      expect(body.roles).toEqual(['user', 'admin']);
    });

    it('rejects roles that do not exist', async () => {
      await asAdmin(
        http()
          .put(`${prefix}/users/${userId}/roles`)
          .send({ roles: ['staff'] }),
      ).expect(400);
    });

    it('can delete users', async () => {
      await asAdmin(http().delete(`${prefix}/users/${otherId}`)).expect(200);
      await asAdmin(http().get(`${prefix}/users/${otherId}`)).expect(404);
    });
  });
});
