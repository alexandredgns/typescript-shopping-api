import supertest from 'supertest';
import app from '../../server';
import { UserStore } from '../../models/user';
import { ProductStore } from '../../models/product';
import client from '../../database';

const request = supertest(app);
const userStore = new UserStore(client);
const productStore = new ProductStore();

describe('Order Handlers', () => {
  let token: string;
  let userId: number;
  let productId: number;
  let orderId: number;

  beforeAll(async () => {
    const user = await userStore.create({
      firstName: 'Order',
      lastName: 'Tester',
      password: 'password123',
    });
    userId = user.id as number;

    const loginResponse = await request
      .post('/users/authenticate')
      .send({
        firstName: 'Order',
        lastName: 'Tester',
        password: 'password123',
      });

    expect(loginResponse.status).toBe(200);

    // Compatível com respostas que retornam o token diretamente
    // ou dentro de um objeto { token }.
    token =
      typeof loginResponse.body === 'string'
        ? loginResponse.body
        : loginResponse.body.token;

    if (!token) {
      throw new Error('Login response did not include a token.');
    }

    const product = await productStore.create({
      name: 'Order Test Product',
      price: 100,
      category: 'test',
    });
    productId = product.id as number;
  });

  it('should require a token to create an order', async () => {
    const response = await request
      .post('/orders')
      .send({ user_id: userId });

    expect(response.status).toBe(401);
  });

  it('should create an order', async () => {
    const response = await request
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ user_id: userId });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('active');
    expect(response.body.user_id).toBe(userId);

    orderId = response.body.id;
  });

  it('should add a product to the order', async () => {
    const response = await request
      .post(`/orders/${orderId}/products`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        product_id: productId,
        quantity: 2,
      });

    expect(response.status).toBe(201);
    expect(response.body.order_id).toBe(orderId);
    expect(response.body.product_id).toBe(productId);
    expect(response.body.quantity).toBe(2);
  });

  it('should reject an invalid product quantity', async () => {
    const response = await request
      .post(`/orders/${orderId}/products`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        product_id: productId,
        quantity: 0,
      });

    expect(response.status).toBe(400);
  });

  it('should return the user’s current order', async () => {
    const response = await request
      .get(`/orders/current/${userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(orderId);
    expect(response.body.user_id).toBe(userId);
    expect(response.body.status).toBe('active');
  });

  it('should return completed orders for the user', async () => {
    const response = await request
      .get(`/orders/completed/${userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
