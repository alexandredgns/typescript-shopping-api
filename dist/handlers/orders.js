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
Object.defineProperty(exports, "__esModule", { value: true });
const order_1 = require("../models/order");
const verifyAuthToken_1 = require("./verifyAuthToken");
const store = new order_1.OrderStore();
const currentOrderByUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
    }
    try {
        const order = yield store.currentOrderByUser(userId);
        if (!order) {
            res.status(404).json({ error: 'Active order not found.' });
            return;
        }
        res.status(200).json(order);
    }
    catch (err) {
        res.status(500).json({ error: 'Could not retrieve active order.' });
    }
});
const completedOrdersByUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
    }
    try {
        const orders = yield store.completedOrdersByUser(userId);
        res.status(200).json(orders);
    }
    catch (err) {
        res.status(500).json({ error: 'Could not retrieve completed orders.' });
    }
});
const create = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = Number(req.body.user_id);
    if (!Number.isInteger(userId) || userId <= 0) {
        res.status(400).json({ error: 'A valid user_id is required.' });
        return;
    }
    try {
        const order = yield store.create(userId);
        res.status(201).json(order);
    }
    catch (err) {
        res.status(500).json({ error: 'Could not create order.' });
    }
});
const addProduct = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const orderProduct = yield store.addProduct(quantity, orderId, productId);
        res.status(201).json(orderProduct);
    }
    catch (err) {
        res.status(400).json({ error: 'Could not add product to order.' });
    }
});
const orderRoutes = (app) => {
    app.get('/orders/current/:userId', verifyAuthToken_1.verifyAuthToken, currentOrderByUser);
    app.get('/orders/completed/:userId', verifyAuthToken_1.verifyAuthToken, completedOrdersByUser);
    app.post('/orders', verifyAuthToken_1.verifyAuthToken, create);
    app.post('/orders/:id/products', verifyAuthToken_1.verifyAuthToken, addProduct);
};
exports.default = orderRoutes;
