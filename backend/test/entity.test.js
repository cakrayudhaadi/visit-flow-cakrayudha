import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/data.js';
import EntityService from '../src/components/entity/entity.service.js';

const originalEntities = structuredClone(store.entities);
beforeEach(() => store.entities.splice(0, store.entities.length, ...structuredClone(originalEntities)));

describe('EntityService', () => {
  test('prefers matching master entities and falls back to history only when needed', async () => {
    const master = await EntityService.getEntities({ search: 'melati', sort: { sortBy: 'name', order: 'asc' } });
    assert.ok(master.data.length > 0);
    assert.ok(master.data.every((entity) => entity.source === 'master'));
    const history = await EntityService.getEntities({ search: 'anggrek', sort: { sortBy: 'name', order: 'asc' } });
    assert.deepEqual(history.data.map((entity) => entity.id), ['hist-001']);
    assert.deepEqual((await EntityService.getEntities({ search: 'none', sort: { sortBy: 'name', order: 'asc' } })).data, []);
  });

  test('filters by segment and sorts the full master list', async () => {
    const filtered = await EntityService.getEntities({
      segment: 'B2B',
      sort: { sortBy: 'name', order: 'desc' },
    });
    assert.equal(filtered.data.length, 4);
    assert.ok(filtered.data.every((entity) => entity.segment === 'B2B'));
    const all = await EntityService.getEntities({ sort: { sortBy: 'name', order: 'asc' } });
    assert.equal(all.data.length, 9);
    assert.ok(all.data.every((entity) => entity.source === 'master'));
  });

  test('creates an entity and exposes the current duplicate-path reference error', async () => {
    const input = { name: 'New Place', type: 'Instansi', segment: 'B2G', region: 'Bandung' };
    const created = await EntityService.createEntities(input);
    assert.deepEqual(created, { id: 'ent-010', ...input, source: 'master' });
    await assert.rejects(EntityService.createEntities(input), ReferenceError);
    assert.equal(store.entities.length, 10);
  });
});
