import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app/app.module.js';
import { AppConfigService } from '../../src/shared/config/config.service.js';
import { UsersRepository } from '../../src/users/users.repository.js';
import { PasswordHasher } from '@nestjs/authentication';
import { PasswordHasherMock } from '../mocks/password-hasher.mock.js';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let prefix: string;

  const newUser = {
    name: 'Ana',
    email: 'ana@example.com',
    password: 'supersecret123',
  };

  const signUp = () =>
    request(app.getHttpServer()).post(`${prefix}/auth/sign-up`).send(newUser);
  const signIn = (email: string, password: string) =>
    request(app.getHttpServer())
      .post(`${prefix}/auth/sign-in`)
      .send({ email, password });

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
    await dataSource.synchronize(true);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE users');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('sign-up', () => {
    it('returns tokens for a new user', async () => {
      const res = await signUp().expect(201);

      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.refreshToken).toEqual(expect.any(String));
      expect(res.body.expiresIn).toEqual(expect.any(Number));
    });

    it('rejects an email that is already registered', async () => {
      await signUp().expect(201);
      await signUp().expect(409);
    });

    it('rejects an invalid body', async () => {
      await request(app.getHttpServer())
        .post(`${prefix}/auth/sign-up`)
        .send({ ...newUser, email: 'not-an-email', password: 'short' })
        .expect(400);
    });
  });

  describe('sign-in', () => {
    beforeEach(async () => {
      await signUp().expect(201);
    });

    it('returns tokens for correct credentials', async () => {
      const res = await signIn(newUser.email, newUser.password).expect(200);

      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it('rejects a wrong password', async () => {
      await signIn(newUser.email, 'wrong-password').expect(401);
    });

    it('gives the same answer for an unknown email and a wrong password', async () => {
      const wrongPassword = await signIn(
        newUser.email,
        'wrong-password',
      ).expect(401);
      const unknownEmail = await signIn(
        'nobody@example.com',
        'whatever123',
      ).expect(401);

      expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
    });
  });

  describe('protected routes', () => {
    it('rejects requests without a token', async () => {
      await request(app.getHttpServer()).get(`${prefix}/users`).expect(401);
    });

    it('accepts requests with a valid token', async () => {
      const { body } = await signUp().expect(201);
      const user = await app.get(UsersRepository).findByEmail(newUser.email);

      await request(app.getHttpServer())
        .get(`${prefix}/users/${user!.id}`)
        .set('Authorization', `Bearer ${body.accessToken}`)
        .expect(200);
    });

    it('rejects a tampered token', async () => {
      const { body } = await signUp().expect(201);

      await request(app.getHttpServer())
        .get(`${prefix}/users`)
        .set('Authorization', `Bearer ${body.accessToken}x`)
        .expect(401);
    });
  });

  describe('refresh and sign-out', () => {
    it('issues a new pair and rejects reusing the old refresh token', async () => {
      const { body: first } = await signUp().expect(201);

      const { body: second } = await request(app.getHttpServer())
        .post(`${prefix}/auth/refresh`)
        .send({ refreshToken: first.refreshToken })
        .expect(200);
      expect(second.accessToken).toEqual(expect.any(String));

      await request(app.getHttpServer())
        .post(`${prefix}/auth/refresh`)
        .send({ refreshToken: first.refreshToken })
        .expect(401);
    });

    it('rejects a refresh token after sign-out', async () => {
      const { body } = await signUp().expect(201);

      await request(app.getHttpServer())
        .post(`${prefix}/auth/sign-out`)
        .send({ refreshToken: body.refreshToken })
        .expect(204);

      await request(app.getHttpServer())
        .post(`${prefix}/auth/refresh`)
        .send({ refreshToken: body.refreshToken })
        .expect(401);
    });
  });

  describe('public routes', () => {
    it('serves health without a token', async () => {
      await request(app.getHttpServer()).get(`${prefix}/health`).expect(200);
    });
  });
});
