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
const supertest_1 = __importDefault(require("supertest"));
const server_1 = __importDefault(require("../../server"));
const user_1 = require("../../models/user");
const product_1 = require("../../models/product");
const database_1 = __importDefault(require("../../database"));
const request = (0, supertest_1.default)(server_1.default);
const userStore = new user_1.UserStore(database_1.default);
const productStore = new product_1.ProductStore();
describe('Order Handlers', () => {
    let token;
    let userId;
    let productId;
    let orderId;
    beforeAll(() => __awaiter(void 0, void 0, void 0, function* () {
        const user = yield userStore.create({
            firstName: 'Order',
            lastName: 'Tester',
            password: 'password123',
        });
        userId = user.id;
        const loginResponse = yield request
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
        const product = yield productStore.create({
            name: 'Order Test Product',
            price: 100,
            category: 'test',
        });
        productId = product.id;
    }));
    it('should require a token to create an order', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
            .post('/orders')
            .send({ user_id: userId });
        expect(response.status).toBe(401);
    }));
    it('should create an order', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
            .post('/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({ user_id: userId });
        expect(response.status).toBe(201);
        expect(response.body.status).toBe('active');
        expect(response.body.user_id).toBe(userId);
        orderId = response.body.id;
    }));
    it('should add a product to the order', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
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
    }));
    it('should reject an invalid product quantity', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
            .post(`/orders/${orderId}/products`)
            .set('Authorization', `Bearer ${token}`)
            .send({
            product_id: productId,
            quantity: 0,
        });
        expect(response.status).toBe(400);
    }));
    it('should return the user’s current order', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
            .get(`/orders/current/${userId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(response.status).toBe(200);
        expect(response.body.id).toBe(orderId);
        expect(response.body.user_id).toBe(userId);
        expect(response.body.status).toBe('active');
    }));
    it('should return completed orders for the user', () => __awaiter(void 0, void 0, void 0, function* () {
        const response = yield request
            .get(`/orders/completed/${userId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    }));
});
