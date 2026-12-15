import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { SEGMENTS, STATUSES, ENTITY_TYPES, ACTIVITY_SORT_FIELDS, ENTITY_SORT_FIELDS } from '../src/utils/enum.js';
import { parseSort, sortItems } from '../src/utils/sorting.js';
import { AppError, fail } from '../src/utils/errorHandler.js';

function response() {
  return {
    code: 200,
    body: undefined,
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

describe('enum and sort parsing', () => {
  test('exports allowed values for filters and sorting', () => {
    assert.deepEqual(SEGMENTS, ['B2G', 'B2B']);
    assert.deepEqual(STATUSES, ['NOT_VISITED', 'VISITED']);
    assert.deepEqual(ENTITY_TYPES, ['Instansi', 'Perusahaan', 'Yayasan']);
    assert.ok(ACTIVITY_SORT_FIELDS.includes('visitDate'));
    assert.ok(ENTITY_SORT_FIELDS.includes('name'));
  });

  test('uses defaults, accepts valid values, and reports invalid values together', () => {
    const fields = ['name', 'region'];
    assert.deepEqual(parseSort({}, fields, 'name'), { sortBy: 'name', order: 'asc', bad: {} });
    assert.deepEqual(parseSort({ sortBy: 'region', order: 'desc' }, fields, 'name'), {
      sortBy: 'region', order: 'desc', bad: {},
    });
    const invalid = parseSort({ sortBy: 'secret', order: 'sideways' }, fields, 'name');
    assert.match(invalid.bad.sortBy, /name, region/);
    assert.match(invalid.bad.order, /asc atau desc/);
  });
});

describe('sortItems', () => {
  const items = [
    { id: 'b', name: 'beta', n: 2 },
    { id: 'a', name: 'Alpha', n: 2 },
    { id: 'c', name: 'charlie', n: 1 },
  ];

  test('sorts case-insensitively in both directions and keeps ties ordered by id', () => {
    assert.deepEqual(sortItems(items, 'name', 'asc').map((item) => item.id), ['a', 'b', 'c']);
    assert.deepEqual(sortItems(items, 'name', 'desc').map((item) => item.id), ['c', 'b', 'a']);
    assert.deepEqual(sortItems(items, 'n', 'asc').map((item) => item.id), ['c', 'a', 'b']);
    assert.deepEqual(sortItems(items, 'n', 'desc').map((item) => item.id), ['a', 'b', 'c']);
    assert.deepEqual(items.map((item) => item.id), ['b', 'a', 'c']);
  });
});

describe('errorHandler', () => {
  test('AppError stores its metadata and defaults details to an empty object', () => {
    const error = new AppError('conflict', 409, { name: 'duplicate' });
    assert.ok(error instanceof Error);
    assert.deepEqual([error.name, error.message, error.statusCode, error.details], [
      'AppError', 'conflict', 409, { name: 'duplicate' },
    ]);
    assert.ok(error.stack);
    assert.deepEqual(new AppError('bad request', 400).details, {});
  });

  test('AppError can be constructed when captureStackTrace is unavailable', () => {
    const original = Error.captureStackTrace;
    try {
      Error.captureStackTrace = undefined;
      assert.equal(new AppError('fallback', 500).statusCode, 500);
    } finally {
      Error.captureStackTrace = original;
    }
  });

  test('fail sends the standard error shape with supplied and default values', () => {
    const supplied = response();
    fail(supplied, 400, 'invalid', { name: 'required' });
    assert.deepEqual([supplied.code, supplied.body], [
      400, { error: { message: 'invalid', fields: { name: 'required' } } },
    ]);
    const defaults = response();
    fail(defaults);
    assert.deepEqual([defaults.code, defaults.body], [
      500, { error: { message: 'Internal Server Error', fields: {} } },
    ]);
  });
});
