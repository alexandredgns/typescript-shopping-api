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
exports.UserStore = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class UserStore {
    constructor(db) {
        this.db = db;
    }
    index() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield this.db.query('SELECT id, first_name AS "firstName", last_name AS "lastName" FROM users');
                return result.rows;
            }
            catch (err) {
                throw new Error(`Could not get users. Error: ${err}`);
            }
        });
    }
    show(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield this.db.query('SELECT id, first_name AS "firstName", last_name AS "lastName" FROM users WHERE id=($1)', [id]);
                return result.rows[0];
            }
            catch (err) {
                throw new Error(`Could not find user ${id}. Error: ${err}`);
            }
        });
    }
    create(u) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const pepper = process.env.BCRYPT_PASSWORD;
                const saltRounds = process.env.SALT_ROUNDS;
                if (!pepper || !saltRounds) {
                    throw new Error('BCRYPT_PASSWORD or SALT_ROUNDS not set in environment');
                }
                const hash = bcrypt_1.default.hashSync(u.password + pepper, parseInt(saltRounds));
                const result = yield this.db.query('INSERT INTO users (first_name, last_name, password_digest) VALUES($1, $2, $3) RETURNING id, first_name AS "firstName", last_name AS "lastName"', [u.firstName, u.lastName, hash]);
                return result.rows[0];
            }
            catch (err) {
                throw new Error(`Could not add new user ${u.firstName}. Error: ${err}`);
            }
        });
    }
    authenticate(firstName, lastName, password) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const pepper = process.env.BCRYPT_PASSWORD;
                if (!pepper)
                    throw new Error('BCRYPT_PASSWORD not set');
                const res = yield this.db.query('SELECT id, first_name AS "firstName", last_name AS "lastName", password_digest FROM users WHERE first_name=($1) AND last_name=($2)', [firstName, lastName]);
                if (res.rows.length) {
                    const user = res.rows[0];
                    if (bcrypt_1.default.compareSync(password + pepper, user.password_digest)) {
                        return {
                            id: user.id,
                            firstName: user.firstName,
                            lastName: user.lastName
                        };
                    }
                }
                return null;
            }
            catch (err) {
                throw new Error(`Could not authenticate user. Error: ${err}`);
            }
        });
    }
}
exports.UserStore = UserStore;
