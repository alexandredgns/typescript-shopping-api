import Client from '../database';

export type Order = {
  id?: number;
  user_id: number;
  status: 'active' | 'complete';
};

export type OrderProduct = {
  order_id: number;
  product_id: number;
  quantity: number;
};

export class OrderStore {
  async currentOrderByUser(userId: number): Promise<Order | undefined> {
    const conn = await Client.connect();

    try {
      const sql = `
        SELECT *
        FROM orders
        WHERE user_id = $1 AND status = 'active'
        ORDER BY id DESC
        LIMIT 1
      `;
      const result = await conn.query(sql, [userId]);
      return result.rows[0];
    } catch (err) {
      throw new Error(`Could not find active order for user ${userId}. Error: ${err}`);
    } finally {
      conn.release();
    }
  }

  async completedOrdersByUser(userId: number): Promise<Order[]> {
    const conn = await Client.connect();

    try {
      const sql = `
        SELECT *
        FROM orders
        WHERE user_id = $1 AND status = 'complete'
        ORDER BY id DESC
      `;
      const result = await conn.query(sql, [userId]);
      return result.rows;
    } catch (err) {
      throw new Error(`Could not find completed orders for user ${userId}. Error: ${err}`);
    } finally {
      conn.release();
    }
  }

  async create(userId: number): Promise<Order> {
    const conn = await Client.connect();

    try {
      const sql = `
        INSERT INTO orders (user_id, status)
        VALUES ($1, 'active')
        RETURNING *
      `;
      const result = await conn.query(sql, [userId]);
      return result.rows[0];
    } catch (err) {
      throw new Error(`Could not create order for user ${userId}. Error: ${err}`);
    } finally {
      conn.release();
    }
  }

  async addProduct(
    quantity: number,
    orderId: number,
    productId: number
  ): Promise<OrderProduct> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Quantity must be a positive integer.');
    }

    const conn = await Client.connect();

    try {
      const sql = `
        INSERT INTO order_products (order_id, product_id, quantity)
        VALUES ($1, $2, $3)
        ON CONFLICT (order_id, product_id)
        DO UPDATE SET quantity = order_products.quantity + EXCLUDED.quantity
        RETURNING *
      `;
      const result = await conn.query(sql, [orderId, productId, quantity]);
      return result.rows[0];
    } catch (err) {
      throw new Error(
        `Could not add product ${productId} to order ${orderId}. Error: ${err}`
      );
    } finally {
      conn.release();
    }
  }
}
