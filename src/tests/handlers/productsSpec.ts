import supertest from 'supertest';
import app from '../../server';

const request = supertest(app);

describe('Product Handlers', () => {
  it('should get the index of products', async () => {
    const response = await request.get('/products');
    expect(response.status).toBe(200);
  });

  it('should require a token to create a product', async () => {
    const response = await request.post('/products').send({ name: 'Fail', price: 10 });
    expect(response.status).toBe(401);
  });
});