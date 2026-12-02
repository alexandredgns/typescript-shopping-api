"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const order_1 = require("../../models/order");
const store = new order_1.OrderStore();
describe('Order Model', () => {
    it('should have a currentOrderByUser method', () => {
        expect(store.currentOrderByUser).toBeDefined();
    });
    it('should have a completedOrdersByUser method', () => {
        expect(store.completedOrdersByUser).toBeDefined();
    });
    it('should have a create method', () => {
        expect(store.create).toBeDefined();
    });
    it('should have an addProduct method', () => {
        expect(store.addProduct).toBeDefined();
    });
});
