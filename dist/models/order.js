"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderStore = void 0;
const database_1 = __importDefault(require("../database"));
class OrderStore {
    currentOrderByUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const conn = yield database_1.default.connect();
            try {
                const sql = `
        SELECT *
        FROM orders
        WHERE user_id = $1 AND status = 'active'
        ORDER BY id DESC
        LIMIT 1
      `;
                const result = yield conn.query(sql, [userId]);
                return result.rows[0];
            }
            catch (err) {
                throw new Error(`Could not find active order for user ${userId}. Error: ${err}`);
            }
            finally {
                conn.release();
            }
        });
    }
    completedOrdersByUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const conn = yield database_1.default.connect();
            try {
                const sql = `
        SELECT *
        FROM orders
        WHERE user_id = $1 AND status = 'complete'
        ORDER BY id DESC
      `;
                const result = yield conn.query(sql, [userId]);
                return result.rows;
            }
            catch (err) {
                throw new Error(`Could not find completed orders for user ${userId}. Error: ${err}`);
            }
            finally {
                conn.release();
            }
        });
    }
    create(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const conn = yield database_1.default.connect();
            try {
                const sql = `
        INSERT INTO orders (user_id, status)
        VALUES ($1, 'active')
        RETURNING *
      `;
                const result = yield conn.query(sql, [userId]);
                return result.rows[0];
            }
            catch (err) {
                throw new Error(`Could not create order for user ${userId}. Error: ${err}`);
            }
            finally {
                conn.release();
            }
        });
    }
    addProduct(quantity, orderId, productId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error('Quantity must be a positive integer.');
            }
            const conn = yield database_1.default.connect();
            try {
                const sql = `
        INSERT INTO order_products (order_id, product_id, quantity)
        VALUES ($1, $2, $3)
        ON CONFLICT (order_id, product_id)
        DO UPDATE SET quantity = order_products.quantity + EXCLUDED.quantity
        RETURNING *
      `;
                const result = yield conn.query(sql, [orderId, productId, quantity]);
                return result.rows[0];
            }
            catch (err) {
                throw new Error(`Could not add product ${productId} to order ${orderId}. Error: ${err}`);
            }
            finally {
                conn.release();
            }
        });
    }
}
exports.OrderStore = OrderStore;
