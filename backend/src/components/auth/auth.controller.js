import AuthService from './auth.service.js';
import { fail } from '../../utils/errorHandler.js';

class AuthController{
    constructor() {
        this.login = this.login.bind(this);
        this.me = this.me.bind(this);
        this.AuthService = AuthService
    }

    async login(req, res){
        const { username, password } = req.body || {};
        if (!username || !password) return fail(res, 400, 'Username dan password wajib diisi.');

        try{
            const response = await AuthService.login({
                username,
                password
            });

            return res.send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }

    async me(req, res){
        return res.send({ id: req.user.id, name: req.user.name, role: req.user.role })
    }
}

export default new AuthController();