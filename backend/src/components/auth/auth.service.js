import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { AppError } from '../../utils/errorHandler.js';
import { store, secret } from '../../data.js';

function verifyPassword(password, stored) {
    const [salt, hash] = stored.split(':');
    const given = crypto.scryptSync(String(password), salt, 32);
    return crypto.timingSafeEqual(given, Buffer.from(hash, 'hex'));
}

class AuthService {
    constructor() {
        this.login = this.login.bind(this);
        this.me = this.me.bind(this);
    }

    async login(dataObject) {
        const { username, password } = dataObject;

        const user = store.users.find((u) => u.username === String(username).toLowerCase());
        if (!user || !verifyPassword(password, user.passwordHash))  throw new AppError('Username atau password salah', 401);
        const token = jwt.sign({ sub: user.id }, secret, { expiresIn: '8h' });
        return ({ token, user: { id: user.id, name: user.name, role: user.role } });
    }

    async me(dataObject) {
        const { segment, status, from, to, search } = dataObject;
        const q = search ? String(search).trim().toLowerCase() : '';
        const data = store.activities
        .filter(
            (a) =>
            (!segment || a.segment === segment) &&
            (!status || a.status === status) &&
            (!from || a.visitDate >= from) &&
            (!to || a.visitDate <= to) &&
            (!q || a.entityName.toLowerCase().includes(q))
        )
        .sort((a, b) => a.visitDate.localeCompare(b.visitDate) || a.id.localeCompare(b.id));
        const visited = data.filter((a) => a.status === 'VISITED').length;
        return ({ data, summary: { total: data.length, visited, notVisited: data.length - visited } });
    }
}

export default new AuthService();  