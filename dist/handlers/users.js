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
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../database"));
const user_1 = require("../models/user");
const verifyAuthToken_1 = require("./verifyAuthToken");
const store = new user_1.UserStore(database_1.default);
const userRoutes = (app) => {
    // Get Users (protected)
    app.get('/users', verifyAuthToken_1.verifyAuthToken, (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const users = yield store.index();
            res.status(200).json(users);
        }
        catch (error) {
            console.error('Could not get users:', error);
            res.status(500).json({ error: 'Could not get users.' });
        }
    }));
    // Get User by ID (protected)
    app.get('/users/:id', verifyAuthToken_1.verifyAuthToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        const id = req.params.id;
        if (typeof id !== 'string' || !/^\d+$/.test(id)) {
            res.status(400).json({ error: 'A valid user ID is required.' });
            return;
        }
        try {
            const user = yield store.show(id);
            if (!user) {
                res.status(404).json({ error: 'User not found.' });
                return;
            }
            res.status(200).json(user);
        }
        catch (error) {
            console.error('Could not get user:', error);
            res.status(500).json({ error: 'Could not get user.' });
        }
    }));
    // Create User (public)
    app.post('/users', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const { firstName, lastName, password } = (_a = req.body) !== null && _a !== void 0 ? _a : {};
        if (typeof firstName !== 'string' ||
            typeof lastName !== 'string' ||
            typeof password !== 'string' ||
            !firstName.trim() ||
            !lastName.trim() ||
            !password) {
            res.status(400).json({
                error: 'First name, last name, and password are required.',
            });
            return;
        }
        try {
            const user = yield store.create({ firstName, lastName, password });
            res.status(201).json(user);
        }
        catch (error) {
            console.error('Could not create user:', error);
            res.status(500).json({ error: 'Could not create user.' });
        }
    }));
    // Authenticate user and emit token (public)
    app.post('/users/authenticate', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const { firstName, lastName, password } = (_a = req.body) !== null && _a !== void 0 ? _a : {};
        if (typeof firstName !== 'string' ||
            typeof lastName !== 'string' ||
            typeof password !== 'string' ||
            !firstName.trim() ||
            !lastName.trim() ||
            !password) {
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
            const user = yield store.authenticate(firstName, lastName, password);
            if (!user) {
                res.status(401).json({ error: 'Invalid credentials.' });
                return;
            }
            const token = jsonwebtoken_1.default.sign({ user }, tokenSecret);
            res.status(200).json({ token });
        }
        catch (error) {
            console.error('Could not authenticate user:', error);
            res.status(500).json({ error: 'Could not authenticate user.' });
        }
    }));
};
exports.default = userRoutes;
