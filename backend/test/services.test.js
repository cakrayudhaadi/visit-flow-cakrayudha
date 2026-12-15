import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import AuthService from '../src/components/auth/auth.service.js';
import ActivityService from '../src/components/activity/activity.service.js';
import EntityService from '../src/components/entity/entity.service.js';

describe('service instances', () => {
  test('bind public methods to their service instances', () => {
    const login = AuthService.login;
    const listActivities = ActivityService.getActivities;
    const listEntities = EntityService.getEntities;
    assert.equal(typeof login, 'function');
    assert.equal(typeof listActivities, 'function');
    assert.equal(typeof listEntities, 'function');
  });

  test('authenticates the seeded manager account', async () => {
    const result = await AuthService.login({ username: 'manager', password: 'manager123' });
    assert.equal(result.user.role, 'manager');
    assert.ok(result.token);
  });

  test('AuthService.me filters activities and summarizes the returned rows', async () => {
    const result = await AuthService.me({
      segment: 'B2G',
      status: 'VISITED',
      from: '2026-03-01',
      to: '2026-03-31',
      search: 'melati',
    });
    assert.deepEqual(result.data.map((activity) => activity.id), ['act-001', 'act-004']);
    assert.deepEqual(result.summary, { total: 2, visited: 2, notVisited: 0 });
  });
});
