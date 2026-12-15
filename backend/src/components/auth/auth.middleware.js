import jwt from 'jsonwebtoken';
import { store, secret } from '../../data.js'
import { fail } from '../../utils/errorHandler.js';

const auth = async (req, res, next) => {
    const m = (req.headers.authorization || '').match(/^Bearer (.+)$/);
    if (!m) return fail(res, 401, 'Silakan login terlebih dahulu.');
    try {
        const user = store.users.find((u) => u.id === jwt.verify(m[1], secret).sub);
        if (!user) throw new Error('unknown user');
        req.user = user;
        next();
    } catch {
        fail(res, 401, 'Sesi tidak valid atau sudah berakhir. Silakan login ulang.');
    }
};

export default auth;
