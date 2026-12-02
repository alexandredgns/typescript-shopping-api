import { Application, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import pool from '../database';
import { UserStore } from '../models/user';
import { verifyAuthToken } from './verifyAuthToken';

const store = new UserStore(pool);

const userRoutes = (app: Application): void => {
  // Get Users (protected)
  app.get('/users', verifyAuthToken, async (_req: Request, res: Response) => {
    try {
      const users = await store.index();
      res.status(200).json(users);
    } catch (error) {
      console.error('Could not get users:', error);
      res.status(500).json({ error: 'Could not get users.' });
    }
  });

  // Get User by ID (protected)
  app.get('/users/:id', verifyAuthToken, async (req: Request, res: Response) => {
    const id = req.params.id;

    if (typeof id !== 'string' || !/^\d+$/.test(id)) {
      res.status(400).json({ error: 'A valid user ID is required.' });
      return;
    }

    try {
      const user = await store.show(id);

      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }

      res.status(200).json(user);
    } catch (error) {
      console.error('Could not get user:', error);
      res.status(500).json({ error: 'Could not get user.' });
    }
  });

  // Create User (public)
  app.post('/users', async (req: Request, res: Response) => {
    const { firstName, lastName, password } = req.body ?? {};

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof password !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !password
    ) {
      res.status(400).json({
        error: 'First name, last name, and password are required.',
      });
      return;
    }

    try {
      const user = await store.create({ firstName, lastName, password });
      res.status(201).json(user);
    } catch (error) {
      console.error('Could not create user:', error);
      res.status(500).json({ error: 'Could not create user.' });
    }
  });

  // Authenticate user and emit token (public)
  app.post('/users/authenticate', async (req: Request, res: Response) => {
    const { firstName, lastName, password } = req.body ?? {};

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof password !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !password
    ) {
      res.status(400).json({
        error: 'First name, last name, and password are required.',
      });
      return;
    }

    const tokenSecret = process.env.TOKEN_SECRET;

    if (!tokenSecret) {
      res.status(500).json({ error: 'TOKEN_SECRET is not configured.' });
      return;
    }

    try {
      const user = await store.authenticate(firstName, lastName, password);

      if (!user) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }

      const token = jwt.sign({ user }, tokenSecret);
      res.status(200).json({ token });
    } catch (error) {
      console.error('Could not authenticate user:', error);
      res.status(500).json({ error: 'Could not authenticate user.' });
    }
  });
};

export default userRoutes;
