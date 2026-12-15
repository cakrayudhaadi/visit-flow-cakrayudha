import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/data.js';
import ActivityService from '../src/components/activity/activity.service.js';
import { AppError } from '../src/utils/errorHandler.js';

const originalActivities = structuredClone(store.activities);
beforeEach(() => store.activities.splice(0, store.activities.length, ...structuredClone(originalActivities)));

describe('ActivityService', () => {
  test('filters activities and derives summary from filtered results', async () => {
    const result = await ActivityService.getActivities({
      segment: 'B2G',
      status: 'VISITED',
      from: '2026-03-01',
      to: '2026-03-31',
      search: ' melati ',
      sort: { sortBy: 'visitDate', order: 'asc' },
    });
    assert.deepEqual(result.data.map((activity) => activity.id), ['act-001', 'act-004']);
    assert.deepEqual(result.summary, { total: 2, visited: 2, notVisited: 0 });
  });

  test('returns all records and handles an empty result', async () => {
    const all = await ActivityService.getActivities({ sort: { sortBy: 'visitDate', order: 'asc' } });
    assert.equal(all.summary.total, 12);
    const empty = await ActivityService.getActivities({
      search: 'missing',
      sort: { sortBy: 'visitDate', order: 'asc' },
    });
    assert.deepEqual(empty, { data: [], summary: { total: 0, visited: 0, notVisited: 0 } });
  });

  test('rejects missing, unknown, and mismatched entities', async () => {
    const base = { segment: 'B2G', visitDate: '2026-04-01', salesId: 'usr-1', salesName: 'Rina' };
    await assert.rejects(ActivityService.createActivities(base), (error) =>
      error instanceof AppError && error.statusCode === 400 && Boolean(error.details.entityId));
    await assert.rejects(ActivityService.createActivities({ ...base, entityId: 'missing' }), (error) =>
      error instanceof AppError && error.statusCode === 400);
    await assert.rejects(ActivityService.createActivities({ ...base, entityId: 'ent-002' }), (error) =>
      error instanceof AppError && error.statusCode === 400);
  });

  test('creates an activity using the current request context', async () => {
    const previousRequest = globalThis.req;
    globalThis.req = { user: { id: 'usr-1' } };
    try {
      const created = await ActivityService.createActivities({
        entityId: 'ent-001',
        segment: 'B2G',
        visitDate: '2026-04-01',
        salesId: 'usr-1',
        salesName: 'Rina',
      });
      assert.deepEqual([created.id, created.status, created.entityName], [
        'act-013', 'NOT_VISITED', 'Kantor Layanan Melati',
      ]);
      await assert.rejects(
        ActivityService.createActivities({
          entityId: 'ent-001',
          segment: 'B2G',
          visitDate: '2026-04-01',
          salesId: 'usr-1',
          salesName: 'Rina',
        }),
        (error) => error.statusCode === 400,
      );
    } finally {
      if (previousRequest === undefined) delete globalThis.req;
      else globalThis.req = previousRequest;
    }
  });

  test('updates an activity, enforces ownership, and rejects missing ids', async () => {
    await assert.rejects(
      ActivityService.updateActivities({ id: 'missing', status: 'VISITED', salesRole: 'manager', salesId: 'usr-3' }),
      (error) => error instanceof AppError && error.statusCode === 404,
    );
    await assert.rejects(
      ActivityService.updateActivities({ id: 'act-002', status: 'VISITED', salesRole: 'sales', salesId: 'usr-1' }),
      (error) => error instanceof AppError && error.statusCode === 403,
    );
    const updated = await ActivityService.updateActivities({
      id: 'act-002',
      status: 'NOT_VISITED',
      salesRole: 'manager',
      salesId: 'usr-3',
    });
    assert.equal(updated.status, 'NOT_VISITED');
  });
});
