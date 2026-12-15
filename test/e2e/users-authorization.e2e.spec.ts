import { adminCredentials } from '../../src/database/typeorm/seeds/users.seeder.js';
import { UsersRepository } from '../../src/users/users.repository.js';
import { e2eTestSetup } from './e2e.setup.js';

describe('Users authorization (e2e)', () => {
  const t = e2eTestSetup();

  let adminToken: string;
  let userToken: string;
  let userId: string;
  let otherId: string;

  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

  async function signUp(email: string) {
    const { body } = await t
      .request()
      .post('/auth/sign-up')
      .send({ name: 'Someone', email, password: 'supersecret123' })
      .expect(201);
    const user = await t.get(UsersRepository).findByEmail(email);
    return { token: body.accessToken as string, id: user!.id };
  }

  beforeEach(async () => {
    const { email, password } = adminCredentials();
    const { body } = await t
      .request()
      .post('/auth/sign-in')
      .send({ email, password })
      .expect(200);
    adminToken = body.accessToken;

    ({ token: userToken, id: userId } = await signUp('user@example.com'));
    ({ id: otherId } = await signUp('other@example.com'));
  });

  describe('regular user', () => {
    it('cannot list users', async () => {
      await t.request().get('/users').set(bearer(userToken)).expect(403);
    });

    it('can view their own account', async () => {
      await t
        .request()
        .get(`/users/${userId}`)
        .set(bearer(userToken))
        .expect(200);
    });

    it("cannot view someone else's account", async () => {
      await t
        .request()
        .get(`/users/${otherId}`)
        .set(bearer(userToken))
        .expect(403);
    });

    it('can update their own account', async () => {
      await t
        .request()
        .patch(`/users/${userId}`)
        .set(bearer(userToken))
        .send({ name: 'New name' })
        .expect(200);
    });

    it("cannot update someone else's account", async () => {
      await t
        .request()
        .patch(`/users/${otherId}`)
        .set(bearer(userToken))
        .send({ name: 'Hacked' })
        .expect(403);
    });

    it('cannot create users', async () => {
      await t
        .request()
        .post('/users')
        .set(bearer(userToken))
        .send({ name: 'X', email: 'x@example.com', password: 'supersecret123' })
        .expect(403);
    });

    it('cannot delete users', async () => {
      await t
        .request()
        .delete(`/users/${otherId}`)
        .set(bearer(userToken))
        .expect(403);
    });

    it('cannot assign roles, not even to themselves', async () => {
      await t
        .request()
        .put(`/users/${userId}/roles`)
        .set(bearer(userToken))
        .send({ roles: ['admin'] })
        .expect(403);
    });
  });

  describe('admin', () => {
    it('can list users', async () => {
      const { body } = await t
        .request()
        .get('/users')
        .set(bearer(adminToken))
        .expect(200);

      expect(body.map((user: { email: string }) => user.email)).toEqual(
        expect.arrayContaining([
          adminCredentials().email,
          'user@example.com',
          'other@example.com',
        ]),
      );
    });

    it("can view anyone's account", async () => {
      await t
        .request()
        .get(`/users/${otherId}`)
        .set(bearer(adminToken))
        .expect(200);
    });

    it('can assign roles', async () => {
      const { body } = await t
        .request()
        .put(`/users/${userId}/roles`)
        .set(bearer(adminToken))
        .send({ roles: ['user', 'admin'] })
        .expect(200);
      expect(body.roles).toEqual(['user', 'admin']);
    });

    it('rejects roles that do not exist', async () => {
      await t
        .request()
        .put(`/users/${userId}/roles`)
        .set(bearer(adminToken))
        .send({ roles: ['staff'] })
        .expect(400);
    });

    it('can delete users', async () => {
      await t
        .request()
        .delete(`/users/${otherId}`)
        .set(bearer(adminToken))
        .expect(200);
      await t
        .request()
        .get(`/users/${otherId}`)
        .set(bearer(adminToken))
        .expect(404);
    });
  });
});
