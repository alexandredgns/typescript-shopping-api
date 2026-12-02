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
const user_1 = require("../../models/user");
const database_1 = __importDefault(require("../../database"));
const store = new user_1.UserStore(database_1.default);
describe('User model', () => {
    let createdUserId;
    it('should create a user without returning the password', () => __awaiter(void 0, void 0, void 0, function* () {
        const user = yield store.create({
            firstName: 'Test',
            lastName: 'User',
            password: 'password123',
        });
        expect(user.id).toEqual(jasmine.any(Number));
        expect(user.firstName).toBe('Test');
        expect(user.lastName).toBe('User');
        expect('password' in user).toBe(false);
        createdUserId = user.id;
    }));
    it('should return users from index', () => __awaiter(void 0, void 0, void 0, function* () {
        const users = yield store.index();
        expect(Array.isArray(users)).toBe(true);
        expect(users.length).toBeGreaterThan(0);
        expect(users[0]).toEqual(jasmine.objectContaining({
            id: jasmine.any(Number),
            firstName: jasmine.any(String),
            lastName: jasmine.any(String),
        }));
    }));
    it('should find the created user by ID', () => __awaiter(void 0, void 0, void 0, function* () {
        const user = yield store.show(String(createdUserId));
        expect(user.id).toBe(createdUserId);
        expect(user.firstName).toBe('Test');
        expect(user.lastName).toBe('User');
    }));
    it('should authenticate the created user with the correct password', () => __awaiter(void 0, void 0, void 0, function* () {
        const user = yield store.authenticate('Test', 'User', 'password123');
        expect(user).not.toBeNull();
        expect(user === null || user === void 0 ? void 0 : user.id).toBe(createdUserId);
    }));
    it('should reject an incorrect password', () => __awaiter(void 0, void 0, void 0, function* () {
        const user = yield store.authenticate('Test', 'User', 'wrong-password');
        expect(user).toBeNull();
    }));
});
