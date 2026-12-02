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
const database_1 = __importDefault(require("../../database"));
const user_1 = require("../../models/user");
const request = (0, supertest_1.default)(server_1.default);
const store = new user_1.UserStore(database_1.default);
describe('User Handlers', () => {
    let token;
    let userId;
    describe('POST /users (Create)', () => {
        it('should create a new user', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .post('/users')
                .send({
                firstName: 'Handler',
                lastName: 'Test',
                password: 'password123'
            });
            expect(response.status).toBe(201);
            expect(response.body.firstName).toBe('Handler');
            expect(response.body.id).toBeDefined();
            userId = response.body.id;
        }));
        it('should return 400 if data is missing', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .post('/users')
                .send({ firstName: 'Incomplete' });
            expect(response.status).toBe(400);
        }));
    });
    describe('POST /users/authenticate', () => {
        it('should login and return a JWT token', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .post('/users/authenticate')
                .send({
                firstName: 'Handler',
                lastName: 'Test',
                password: 'password123'
            });
            expect(response.status).toBe(200);
            expect(response.body.token).toBeDefined();
            token = response.body.token;
        }));
        it('should return 401 for invalid credentials', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .post('/users/authenticate')
                .send({
                firstName: 'Handler',
                lastName: 'Test',
                password: 'wrong'
            });
            expect(response.status).toBe(401);
        }));
    });
    describe('GET /users (Index)', () => {
        it('should require a token to list users', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request.get('/users');
            expect(response.status).toBe(401);
        }));
        it('should return a list of users with a valid token', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .get('/users')
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        }));
    });
    describe('GET /users/:id (Show)', () => {
        it('should require a token to show a user', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request.get(`/users/${userId}`);
            expect(response.status).toBe(401);
        }));
        it('should return the user details with a valid token', () => __awaiter(void 0, void 0, void 0, function* () {
            const response = yield request
                .get(`/users/${userId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body.id).toBe(userId);
            expect(response.body.firstName).toBe('Handler');
        }));
    });
});
