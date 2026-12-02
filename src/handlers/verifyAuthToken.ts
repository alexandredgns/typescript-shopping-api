import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const verifyAuthToken = (
    req: Request,
    res: Response,
    next: NextFunction
) : void => {

    const authorizationHeader = req.headers.authorization;
    const tokenSecret = process.env.TOKEN_SECRET;

    if (!tokenSecret || !authorizationHeader?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Access Denied, Invalid Token!' });
        return;
    }

    const token = authorizationHeader?.slice('Bearer '.length).trim();

    if (!token) {
        res.status(401).json({ error: 'Access Denied, Invalid Token!' });
        return;
    }

    try {
        jwt.verify(token, tokenSecret);
        next();
    } catch {
        res.status(401).json({ error:'Access denied, Invalid Token!' });
    }
};