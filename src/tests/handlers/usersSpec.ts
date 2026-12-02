import supertest from 'supertest';
import app from '../../server';
import client from '../../database';
import { UserStore } from '../../models/user';

const request = supertest(app);
const store = new UserStore(client);

describe('User Handlers', () => {
  let token: string;
  let userId: number;

  describe('POST /users (Create)', () => {
    it('should create a new user', async () => {
      const response = await request
        .post('/users')
        .send({
          firstName: 'Handler',
          lastName: 'Test',
          password: 'password123'
        });

      expect(response.status).toBe(201);
      expect(response.body.firstName).toBe('Handler');
      expect(response.body.id).toBeDefined();
      userId = response.body.id;
    });

    it('should return 400 if data is missing', async () => {
      const response = await request
        .post('/users')
        .send({ firstName: 'Incomplete' });
      
      expect(response.status).toBe(400);
    });
  });

  describe('POST /users/authenticate', () => {
    it('should login and return a JWT token', async () => {
      const response = await request
        .post('/users/authenticate')
        .send({
          firstName: 'Handler',
          lastName: 'Test',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.token).toBeDefined();
      token = response.body.token;
    });

    it('should return 401 for invalid credentials', async () => {
      const response = await request
        .post('/users/authenticate')
        .send({
          firstName: 'Handler',
          lastName: 'Test',
          password: 'wrong'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /users (Index)', () => {
    it('should require a token to list users', async () => {
      const response = await request.get('/users');
      expect(response.status).toBe(401);
    });

    it('should return a list of users with a valid token', async () => {
      const response = await request
        .get('/users')
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /users/:id (Show)', () => {
    it('should require a token to show a user', async () => {
      const response = await request.get(`/users/${userId}`);
      expect(response.status).toBe(401);
    });

    it('should return the user details with a valid token', async () => {
      const response = await request
        .get(`/users/${userId}`)
        .set('Authorization', `Bearer ${token}`);
      
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(userId);
      expect(response.body.firstName).toBe('Handler');
    });
  });
});
