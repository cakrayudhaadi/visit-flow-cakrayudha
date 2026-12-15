import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { store, key, entityPool, secret } from '../src/data.js';

describe('seed data', () => {
  test('contains hashed users and seeded entities and activities', () => {
    assert.deepEqual(store.users.map((user) => user.username), ['rina', 'budi', 'manager']);
    assert.deepEqual(store.users.map((user) => user.role), ['sales', 'sales', 'manager']);
    for (const user of store.users) {
      assert.match(user.passwordHash, /^[0-9a-f]{32}:[0-9a-f]{64}$/);
      assert.ok(!user.passwordHash.includes(user.username));
    }
    assert.equal(store.entities.length, 9);
    assert.equal(store.activities.length, 12);
    const names = Object.fromEntries(store.users.map((user) => [user.id, user.name]));
    assert.ok(store.activities.every((activity) => activity.salesName === names[activity.salesId]));
  });

  test('contains history-only entities and a non-empty jwt secret', () => {
    assert.deepEqual(
      store.activities.filter((activity) => activity.entityId.startsWith('hist-')).map((activity) => activity.entityName),
      ['Klinik Pratama Anggrek', 'Warung Digital Nusantara'],
    );
    assert.equal(typeof secret, 'string');
    assert.ok(secret.length > 0);
  });
});

describe('key and entityPool', () => {
  test('normalizes names and types while distinguishing different types', () => {
    const entity = { name: '  Melati Mandiri ', type: 'Yayasan' };
    assert.equal(key(entity), key({ name: 'melati mandiri', type: 'yayasan' }));
    assert.notEqual(key(entity), key({ name: 'Melati Mandiri', type: 'Perusahaan' }));
  });

  test('merges master and history entities without duplicate keys', () => {
    const pool = entityPool();
    assert.equal(pool.length, 11);
    assert.equal(new Set(pool.map(key)).size, pool.length);
    assert.equal(pool.filter((entity) => entity.source === 'master').length, 9);
    assert.deepEqual(pool.filter((entity) => entity.source === 'history').map((entity) => entity.id).sort(), ['hist-001', 'hist-002']);
  });

  test('adds activities without a master entity to the history pool', () => {
    const activity = {
      id: 'act-new',
      entityId: 'hist-new',
      entityName: 'New History Entity',
      entityType: 'Instansi',
      segment: 'B2G',
      region: 'Bandung',
    };
    store.activities.push(activity);
    assert.ok(entityPool().some((entity) => entity.id === 'hist-new' && entity.source === 'history'));
    store.activities.pop();
  });
});
