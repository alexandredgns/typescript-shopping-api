import express, { Request, Response } from 'express';
import { OrderStore } from '../models/order';
import { verifyAuthToken } from './verifyAuthToken';

const store = new OrderStore();

const currentOrderByUser = async (req: Request, res: Response): Promise<void> => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }

  try {
    const order = await store.currentOrderByUser(userId);

    if (!order) {
      res.status(404).json({ error: 'Active order not found.' });
      return;
    }

    res.status(200).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Could not retrieve active order.' });
  }
};

const completedOrdersByUser = async (req: Request, res: Response): Promise<void> => {
  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }

  try {
    const orders = await store.completedOrdersByUser(userId);
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Could not retrieve completed orders.' });
  }
};

const create = async (req: Request, res: Response): Promise<void> => {
  const userId = Number(req.body.user_id);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: 'A valid user_id is required.' });
    return;
  }

  try {
    const order = await store.create(userId);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Could not create order.' });
  }
};

const addProduct = async (req: Request, res: Response): Promise<void> => {
  const orderId = Number(req.params.id);
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'A valid product_id is required.' });
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    res.status(400).json({ error: 'Quantity must be a positive integer.' });
    return;
  }

  try {
    const orderProduct = await store.addProduct(quantity, orderId, productId);
    res.status(201).json(orderProduct);
  } catch (err) {
    res.status(400).json({ error: 'Could not add product to order.' });
  }
};

const orderRoutes = (app: express.Application): void => {
  app.get('/orders/current/:userId', verifyAuthToken, currentOrderByUser);
  app.get('/orders/completed/:userId', verifyAuthToken, completedOrdersByUser);
  app.post('/orders', verifyAuthToken, create);
  app.post('/orders/:id/products', verifyAuthToken, addProduct);
};

export default orderRoutes;
