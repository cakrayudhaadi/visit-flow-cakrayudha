import { test } from 'node:test';
import assert from 'node:assert/strict';
import activityRoutes from '../src/components/activity/activity.routes.js';
import authRoutes from '../src/components/auth/auth.routes.js';
import entityRoutes from '../src/components/entity/entity.routes.js';

const routes = (router) => router.stack
  .filter((layer) => layer.route)
  .map((layer) => ({
    path: layer.route.path,
    methods: Object.keys(layer.route.methods).filter((method) => layer.route.methods[method]),
    middlewareCount: layer.route.stack.length,
  }));

test('auth routes register login and authenticated profile endpoints', () => {
  assert.deepEqual(routes(authRoutes), [
    { path: '/login', methods: ['post'], middlewareCount: 1 },
    { path: '/me', methods: ['get'], middlewareCount: 2 },
  ]);
});

test('entity routes protect listing and creation', () => {
  assert.deepEqual(routes(entityRoutes), [
    { path: '', methods: ['get'], middlewareCount: 2 },
    { path: '', methods: ['post'], middlewareCount: 2 },
  ]);
});

test('activity routes protect listing, creation, and updates', () => {
  assert.deepEqual(routes(activityRoutes), [
    { path: '', methods: ['get'], middlewareCount: 2 },
    { path: '', methods: ['post'], middlewareCount: 2 },
    { path: '/:id', methods: ['patch'], middlewareCount: 2 },
  ]);
});
