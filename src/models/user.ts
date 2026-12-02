import bcrypt from 'bcrypt';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export interface User {
  id: number;
  firstName: string;
  lastName: string;
}

export interface UserInput {
  firstName: string;
  lastName: string;
  password: string;
}

type UserRow = {
  id: number;
  first_name: string;
  last_name: string;
  password_digest: string;
};

export class UserStore {
  constructor(private db: Pool) {}

  async index(): Promise<User[]> {
    try {
      const result = await this.db.query('SELECT id, first_name AS "firstName", last_name AS "lastName" FROM users');
      return result.rows;
    } catch (err) {
      throw new Error(`Could not get users. Error: ${err}`);
    }
  }

  async show(id: string): Promise<User> {
    try {
      const result = await this.db.query(
        'SELECT id, first_name AS "firstName", last_name AS "lastName" FROM users WHERE id=($1)',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      throw new Error(`Could not find user ${id}. Error: ${err}`);
    }
  }

  async create(u: UserInput): Promise<User> {
    try {
      const pepper = process.env.BCRYPT_PASSWORD;
      const saltRounds = process.env.SALT_ROUNDS;

      if (!pepper || !saltRounds) {
        throw new Error('BCRYPT_PASSWORD or SALT_ROUNDS not set in environment');
      }

      const hash = bcrypt.hashSync(u.password + pepper, parseInt(saltRounds));

      const result = await this.db.query(
        'INSERT INTO users (first_name, last_name, password_digest) VALUES($1, $2, $3) RETURNING id, first_name AS "firstName", last_name AS "lastName"',
        [u.firstName, u.lastName, hash]
      );

      return result.rows[0];
    } catch (err) {
      throw new Error(`Could not add new user ${u.firstName}. Error: ${err}`);
    }
  }

  async authenticate(firstName: string, lastName: string, password: string): Promise<User | null> {
    try {
      const pepper = process.env.BCRYPT_PASSWORD;
      if (!pepper) throw new Error('BCRYPT_PASSWORD not set');

      const res = await this.db.query(
        'SELECT id, first_name AS "firstName", last_name AS "lastName", password_digest FROM users WHERE first_name=($1) AND last_name=($2)',
        [firstName, lastName]
      );

      if (res.rows.length) {
        const user = res.rows[0];
        if (bcrypt.compareSync(password + pepper, user.password_digest)) {
          return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName
          };
        }
      }
      return null;
    } catch (err) {
      throw new Error(`Could not authenticate user. Error: ${err}`);
    }
  }
}