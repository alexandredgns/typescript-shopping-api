import { UserStore } from '../../models/user';
import client from '../../database';

const store = new UserStore(client);

describe('User model', () => {
  let createdUserId: number;

  it('should create a user without returning the password', async () => {
    const user = await store.create({
      firstName: 'Test',
      lastName: 'User',
      password: 'password123',
    });

    expect(user.id).toEqual(jasmine.any(Number));
    expect(user.firstName).toBe('Test');
    expect(user.lastName).toBe('User');
    expect('password' in user).toBe(false);
    createdUserId = user.id;
  });

  it('should return users from index', async () => {
    const users = await store.index();

    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBeGreaterThan(0);
    expect(users[0]).toEqual(
      jasmine.objectContaining({
        id: jasmine.any(Number),
        firstName: jasmine.any(String),
        lastName: jasmine.any(String),
      })
    );
  });

  it('should find the created user by ID', async () => {
    const user = await store.show(String(createdUserId));

    expect(user.id).toBe(createdUserId);
    expect(user.firstName).toBe('Test');
    expect(user.lastName).toBe('User');
  });

  it('should authenticate the created user with the correct password', async () => {
    const user = await store.authenticate(
      'Test',
      'User',
      'password123'
    );

    expect(user).not.toBeNull();
    expect(user?.id).toBe(createdUserId);
  });

  it('should reject an incorrect password', async () => {
    const user = await store.authenticate(
      'Test',
      'User',
      'wrong-password'
    );

    expect(user).toBeNull();
  });
});
