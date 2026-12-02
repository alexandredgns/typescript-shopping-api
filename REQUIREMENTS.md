# Project Requirements

## API Routes

Protected routes require a JWT in the request header:

```text
Authorization: Bearer <token>
```

### Products

| HTTP Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | Lists products |
| `GET` | `/products/:id` | Public | Returns a product |
| `POST` | `/products` | Token required | Creates a product |

### Users

| HTTP Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users` | Token required | Lists users |
| `GET` | `/users/:id` | Token required | Returns a user |
| `POST` | `/users` | Public | Creates a user |
| `POST` | `/users/authenticate` | Public | Authenticates a user and returns a token |

### Orders

| HTTP Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/orders/current/:user_id` | Token required | Returns the user's active order |
| `GET` | `/orders/completed/:user_id` | Token required | Lists the user's completed orders |
| `POST` | `/orders` | Token required | Creates an order |
| `POST` | `/orders/:id/products` | Token required | Adds a product to an order |

## Database schema

Types shown are for PostgreSQL.

### `users`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `first_name` | `VARCHAR(100)` | Not null |
| `last_name` | `VARCHAR(100)` | Not null |
| `password_digest` | `VARCHAR` | Not null; password stored as a hash |

### `products`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(255)` | Not null |
| `price` | `NUMERIC(10, 2)` | Not null |
| `category` | `VARCHAR(100)` | Optional |

### `orders`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `user_id` | `INTEGER` | Not null; foreign key to `users(id)` |
| `status` | `VARCHAR(20)` | Not null; `active` or `complete` |

### `order_products`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `order_id` | `INTEGER` | Foreign key to `orders(id)` |
| `product_id` | `INTEGER` | Foreign key to `products(id)` |
| `quantity` | `INTEGER` | Not null; must be greater than zero |

The `order_products` table links orders and products. A composite primary key using `order_id` and `product_id` is recommended to prevent duplicate rows for the same product in an order.

## Expected request formats

### Create a user — `POST /users`

```json
{
  "firstName": "Ana",
  "lastName": "Silva",
  "password": "SecurePassword123"
}
```

### Authenticate a user — `POST /users/authenticate`

```json
{
  "firstName": "Ana",
  "lastName": "Silva",
  "password": "SecurePassword123"
}
```

### Create a product — `POST /products`

```json
{
  "name": "Mechanical keyboard",
  "price": 249.90,
  "category": "Electronics"
}
```

### Create an order — `POST /orders`

```json
{
  "user_id": 1
}
```

### Add a product to an order — `POST /orders/:id/products`

```json
{
  "product_id": 1,
  "quantity": 2
}
```
