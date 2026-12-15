import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { store, secret } from '../src/data.js';
import AuthService from '../src/components/auth/auth.service.js';
import auth from '../src/components/auth/auth.middleware.js';

const originalUsers = structuredClone(store.users);
beforeEach(() => store.users.splice(0, store.users.length, ...structuredClone(originalUsers)));

function response() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

describe('AuthService', () => {
  test('authenticates case-insensitive usernames and omits password hashes', async () => {
    const result = await AuthService.login({ username: 'RINA', password: 'rina123' });
    assert.equal(result.user.id, 'usr-1');
    assert.equal(jwt.verify(result.token, secret).sub, 'usr-1');
    assert.deepEqual(Object.keys(result.user).sort(), ['id', 'name', 'role']);
    assert.equal(jwt.decode(result.token).exp - jwt.decode(result.token).iat, 8 * 60 * 60);
  });

  test('uses the same unauthorized error for unknown users and wrong passwords', async () => {
    await assert.rejects(AuthService.login({ username: 'unknown', password: 'x' }), { statusCode: 401 });
    await assert.rejects(AuthService.login({ username: 'rina', password: 'wrong' }), { statusCode: 401 });
  });
});

describe('auth middleware', () => {
  test('rejects missing and malformed bearer headers', () => {
    for (const authorization of [undefined, 'Basic abc', 'Bearer']) {
      const res = response();
      let nextCalled = false;
      auth({ headers: { authorization } }, res, () => { nextCalled = true; });
      assert.equal(res.statusCode, 401);
      assert.equal(nextCalled, false);
    }
  });

  test('attaches the verified user and calls next', () => {
    const token = jwt.sign({ sub: 'usr-1' }, secret);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = response();
    let nextCalled = false;
    auth(req, res, () => { nextCalled = true; });
    assert.equal(req.user.id, 'usr-1');
    assert.equal(nextCalled, true);
    assert.equal(res.statusCode, undefined);
  });

  test('rejects invalid signatures and tokens for users no longer present', () => {
    const tokens = [jwt.sign({ sub: 'usr-1' }, 'other-secret'), jwt.sign({ sub: 'missing-user' }, secret)];
    for (const token of tokens) {
      const res = response();
      auth({ headers: { authorization: `Bearer ${token}` } }, res, () => assert.fail('next must not run'));
      assert.equal(res.statusCode, 401);
      assert.match(res.body.error.message, /Sesi tidak valid/);
    }
  });
});
