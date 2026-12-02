"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyAuthToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const verifyAuthToken = (req, res, next) => {
    const authorizationHeader = req.headers.authorization;
    const tokenSecret = process.env.TOKEN_SECRET;
    if (!tokenSecret || !(authorizationHeader === null || authorizationHeader === void 0 ? void 0 : authorizationHeader.startsWith('Bearer '))) {
        res.status(401).json({ error: 'Access Denied, Invalid Token!' });
        return;
    }
    const token = authorizationHeader === null || authorizationHeader === void 0 ? void 0 : authorizationHeader.slice('Bearer '.length).trim();
    if (!token) {
        res.status(401).json({ error: 'Access Denied, Invalid Token!' });
        return;
    }
    try {
        jsonwebtoken_1.default.verify(token, tokenSecret);
        next();
    }
    catch (_a) {
        res.status(401).json({ error: 'Access denied, Invalid Token!' });
    }
};
exports.verifyAuthToken = verifyAuthToken;
