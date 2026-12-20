import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

jest.setTimeout(60000);

describe('Roles and login (e2e)', () => {
  let app: INestApplication;

  async function login(email: string, password = 'Password123!') {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(201);
    return res.body.access_token as string;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a login with the wrong password', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@brits.test', password: 'wrong-password' })
      .expect(401);
  });

  it('rejects a verify request with no token', () => {
    return request(app.getHttpServer())
      .patch('/donations/1/verify')
      .expect(401);
  });

  it('stops a business from verifying donations', async () => {
    const token = await login('hotel@brits.test');
    return request(app.getHttpServer())
      .patch('/donations/1/verify')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('stops an organisation from verifying donations', async () => {
    const token = await login('kibera@brits.test');
    return request(app.getHttpServer())
      .patch('/donations/1/verify')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('stops an organisation from verifying another organisation', async () => {
    const token = await login('kibera@brits.test');
    return request(app.getHttpServer())
      .patch('/organisations/5/verify')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('lets an admin see all donations', async () => {
    const adminPassword = process.env.ADMIN_NEW_PASSWORD;
    if (!adminPassword) {
      throw new Error('Set ADMIN_NEW_PASSWORD before running this test');
    }
    const token = await login('admin@brits.test', adminPassword);
    return request(app.getHttpServer())
      .get('/donations')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});