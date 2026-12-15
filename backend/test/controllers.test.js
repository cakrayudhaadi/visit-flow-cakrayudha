import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import ActivityController from '../src/components/activity/activity.controller.js';
import ActivityService from '../src/components/activity/activity.service.js';
import AuthController from '../src/components/auth/auth.controller.js';
import AuthService from '../src/components/auth/auth.service.js';
import EntityController from '../src/components/entity/entity.controller.js';
import EntityService from '../src/components/entity/entity.service.js';

function response() {
  return {
    code: 200,
    body: undefined,
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
  };
}

const user = { id: 'usr-1', name: 'Rina Wulandari', role: 'sales' };

describe('AuthController', () => {
  test('returns a successful login response', async (t) => {
    t.mock.method(AuthService, 'login', async () => ({ token: 'signed-token', user }));
    const res = response();
    await AuthController.login({ body: { username: 'rina', password: 'pass' } }, res);
    assert.deepEqual(res.body, { token: 'signed-token', user });
  });

  test('validates login input and returns service errors', async (t) => {
    const missing = response();
    await AuthController.login({}, missing);
    assert.equal(missing.code, 400);
    t.mock.method(AuthService, 'login', async () => { throw Object.assign(new Error('denied'), { statusCode: 401 }); });
    const denied = response();
    await AuthController.login({ body: { username: 'x', password: 'x' } }, denied);
    assert.equal(denied.code, 401);
    assert.equal(denied.body.error.message, 'denied');
  });

  test('returns only public user fields from me', async () => {
    const res = response();
    await AuthController.me({ user: { ...user, passwordHash: 'secret' } }, res);
    assert.deepEqual(res.body, { id: user.id, name: user.name, role: user.role });
  });
});

describe('ActivityController', () => {
  test('validates query filters and sorting before calling the service', async () => {
    const res = response();
    await ActivityController.getActivities({ query: { segment: 'invalid', sortBy: 'secret', order: 'sideways' } }, res);
    assert.equal(res.code, 400);
    assert.deepEqual(Object.keys(res.body.error.fields).sort(), ['order', 'segment', 'sortBy']);
  });

  test('returns activity service results', async (t) => {
    t.mock.method(ActivityService, 'getActivities', async () => ({ data: [], summary: { total: 0, visited: 0, notVisited: 0 } }));
    const res = response();
    await ActivityController.getActivities({ query: {} }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.summary.total, 0);
  });

  test('maps activity list errors into error responses', async (t) => {
    t.mock.method(ActivityService, 'getActivities', async () => {
      throw Object.assign(new Error('activity failure'), { statusCode: 503 });
    });
    const res = response();
    await ActivityController.getActivities({ query: {} }, res);
    assert.equal(res.code, 503);
    assert.equal(res.body.error.message, 'activity failure');
  });

  test('validates create and update input', async () => {
    const createRes = response();
    await ActivityController.createActivities({ user }, createRes);
    assert.equal(createRes.code, 400);
    assert.deepEqual(Object.keys(createRes.body.error.fields).sort(), ['segment', 'visitDate']);
    const updateRes = response();
    await ActivityController.updateActivities({ user, params: { id: 'act-1' }, body: { status: 'DONE' } }, updateRes);
    assert.equal(updateRes.code, 400);
    assert.ok(updateRes.body.error.fields.status);
  });

  test('creates an activity and returns status 201', async (t) => {
    const activity = { id: 'act-013', status: 'NOT_VISITED' };
    const createMock = t.mock.method(ActivityService, 'createActivities', async () => activity);
    const res = response();
    await ActivityController.createActivities({
      user,
      body: { entityId: 'ent-001', segment: 'B2G', visitDate: '2026-04-01' },
    }, res);
    assert.equal(res.code, 201);
    assert.equal(res.body, activity);
    assert.deepEqual(createMock.mock.calls[0].arguments[0], {
      entityId: 'ent-001',
      segment: 'B2G',
      visitDate: '2026-04-01',
      salesId: user.id,
      salesName: user.name,
    });
  });

  test('maps activity creation service errors into error responses', async (t) => {
    t.mock.method(ActivityService, 'createActivities', async () => {
      throw Object.assign(new Error('duplicate plan'), { statusCode: 409 });
    });
    const res = response();
    await ActivityController.createActivities({
      user,
      body: { entityId: 'ent-001', segment: 'B2G', visitDate: '2026-04-01' },
    }, res);
    assert.equal(res.code, 409);
    assert.equal(res.body.error.message, 'duplicate plan');
  });

  test('updates an activity', async (t) => {
    const activity = { id: 'act-001', status: 'VISITED' };
    t.mock.method(ActivityService, 'updateActivities', async () => activity);
    const updated = response();
    await ActivityController.updateActivities({
      user,
      params: { id: 'act-001' },
      body: { status: 'VISITED' },
    }, updated);
    assert.equal(updated.body, activity);
  });

  test('maps update service errors', async (t) => {
    t.mock.method(ActivityService, 'updateActivities', async () => {
      throw Object.assign(new Error('update failure'), { statusCode: 404 });
    });
    const failed = response();
    await ActivityController.updateActivities({
      user,
      params: { id: 'missing' },
      body: { status: 'VISITED' },
    }, failed);
    assert.equal(failed.code, 404);
    assert.equal(failed.body.error.message, 'update failure');
  });

  test('maps unexpected service errors into an error response', async (t) => {
    t.mock.method(ActivityService, 'updateActivities', async () => { throw new Error('boom'); });
    const res = response();
    await ActivityController.updateActivities({ user, params: { id: 'act-1' }, body: { status: 'VISITED' } }, res);
    assert.equal(res.code, 500);
    assert.equal(res.body.error.message, 'boom');
  });
});

describe('EntityController', () => {
  test('rejects invalid filters and invalid create fields', async () => {
    const query = response();
    await EntityController.getEntities({ query: { segment: 'invalid' } }, query);
    assert.equal(query.code, 400);
    const create = response();
    await EntityController.createEntities({ body: { name: ' ', type: 'bad', segment: 'bad', region: '' } }, create);
    assert.equal(create.code, 400);
    assert.deepEqual(Object.keys(create.body.error.fields).sort(), ['name', 'region', 'segment', 'type']);
  });

  test('returns entity lists and creates validated entities', async (t) => {
    const entities = { data: [{ id: 'ent-001' }] };
    t.mock.method(EntityService, 'getEntities', async () => entities);
    const list = response();
    await EntityController.getEntities({ query: {} }, list);
    assert.equal(list.body, entities);

    const entity = { id: 'ent-010', name: 'New Place', source: 'master' };
    t.mock.method(EntityService, 'createEntities', async () => entity);
    const created = response();
    await EntityController.createEntities({
      body: { name: ' New Place ', type: 'Instansi', segment: 'B2G', region: ' Bandung ' },
    }, created);
    assert.equal(created.code, 201);
    assert.equal(created.body, entity);
  });

  test('maps entity creation service errors into error responses', async (t) => {
    t.mock.method(EntityService, 'createEntities', async () => {
      throw Object.assign(new Error('duplicate entity'), { statusCode: 409 });
    });
    const res = response();
    await EntityController.createEntities({
      body: { name: 'New Place', type: 'Instansi', segment: 'B2G', region: 'Bandung' },
    }, res);
    assert.equal(res.code, 409);
    assert.equal(res.body.error.message, 'duplicate entity');
  });

  test('returns entity service errors', async (t) => {
    t.mock.method(EntityService, 'getEntities', async () => { throw Object.assign(new Error('failed'), { statusCode: 503 }); });
    const res = response();
    await EntityController.getEntities({ query: {} }, res);
    assert.equal(res.code, 503);
    assert.equal(res.body.error.message, 'failed');
  });
});
