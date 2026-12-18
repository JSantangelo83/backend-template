import { UsersRepository } from '../../src/users/users.repository.js';
import { e2eTestSetup } from './e2e.setup.js';

describe('Authentication (e2e)', () => {
  const t = e2eTestSetup();

  const newUser = {
    name: 'Ana',
    email: 'ana@example.com',
    password: 'supersecret123',
  };

  const signUp = () => t.request().post('/auth/sign-up').send(newUser);
  const signIn = (email: string, password: string) =>
    t.request().post('/auth/sign-in').send({ email, password });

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
      await t
        .request()
        .post('/auth/sign-up')
        .send({ ...newUser, email: 'not-an-email', password: 'short' })
        .expect(400);
    });

    it('rejects a valid token whose user no longer exists', async () => {
      const email = 'gone@example.com';
      const { body } = await t
        .request()
        .post('/auth/sign-up')
        .send({ name: 'Gone', email, password: 'supersecret123' })
        .expect(201);

      const usersRepository = t.get(UsersRepository);
      const user = await usersRepository.findByEmail(email);
      await usersRepository.remove(user!.id);

      await t
        .request()
        .get(`/users/${user!.id}`)
        .set({ Authorization: `Bearer ${body.accessToken}` })
        .expect(401);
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
      await t.request().get('/users').expect(401);
    });

    it('accepts requests with a valid token', async () => {
      const { body } = await signUp().expect(201);
      const user = await t.get(UsersRepository).findByEmail(newUser.email);

      await t
        .request()
        .get(`/users/${user!.id}`)
        .set('Authorization', `Bearer ${body.accessToken}`)
        .expect(200);
    });

    it('rejects a tampered token', async () => {
      const { body } = await signUp().expect(201);

      await t
        .request()
        .get('/users')
        .set('Authorization', `Bearer ${body.accessToken}x`)
        .expect(401);
    });
  });

  describe('refresh and sign-out', () => {
    it('issues a new pair and rejects reusing the old refresh token', async () => {
      const { body: first } = await signUp().expect(201);

      const { body: second } = await t
        .request()
        .post('/auth/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(200);
      expect(second.accessToken).toEqual(expect.any(String));

      await t
        .request()
        .post('/auth/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(401);
    });

    it('rejects a refresh token after sign-out', async () => {
      const { body } = await signUp().expect(201);

      await t
        .request()
        .post('/auth/sign-out')
        .send({ refreshToken: body.refreshToken })
        .expect(204);
      await t
        .request()
        .post('/auth/refresh')
        .send({ refreshToken: body.refreshToken })
        .expect(401);
    });
  });

  describe('public routes', () => {
    it('serves health without a token', async () => {
      await t.request({ prefixed: false }).get('/health').expect(200);
    });
  });
});
