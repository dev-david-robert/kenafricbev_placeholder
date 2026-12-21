import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveFlavorFromPath,
  getAdjacentFlavor,
  stepSpring,
  computeCountdown,
  computePressureScale,
  computeScrollPose,
  FLAVOR_ORDER,
} from './flavors';

test('resolveFlavorFromPath normalizes routes and defaults safely to burst', () => {
  assert.equal(resolveFlavorFromPath('/'), 'burst');
  assert.equal(resolveFlavorFromPath('/burst'), 'burst');
  assert.equal(resolveFlavorFromPath('/burst/'), 'burst');
  assert.equal(resolveFlavorFromPath('/cola-boost'), 'cola-boost');
  assert.equal(resolveFlavorFromPath('/cola-boost/?utm=test'), 'cola-boost');
  assert.equal(resolveFlavorFromPath('/REFRESH'), 'refresh');
  assert.equal(resolveFlavorFromPath('/power'), 'power');
  assert.equal(resolveFlavorFromPath('/recharge/'), 'recharge');
  assert.equal(resolveFlavorFromPath('/ORIGINAL?ref=nav'), 'original');
  assert.equal(resolveFlavorFromPath('/unknown-route'), 'burst');
});

test('getAdjacentFlavor wraps cleanly around all six flavors', () => {
  assert.equal(FLAVOR_ORDER.length, 6);
  assert.equal(getAdjacentFlavor('burst', 1), 'cola-boost');
  assert.equal(getAdjacentFlavor('cola-boost', 1), 'refresh');
  assert.equal(getAdjacentFlavor('refresh', 1), 'power');
  assert.equal(getAdjacentFlavor('power', 1), 'recharge');
  assert.equal(getAdjacentFlavor('recharge', 1), 'original');
  assert.equal(getAdjacentFlavor('original', 1), 'burst');
  assert.equal(getAdjacentFlavor('burst', -1), 'original');
});

test('stepSpring converges toward target without NaN or overshoot blowup', () => {
  let state = { value: 0, velocity: 0 };
  for (let i = 0; i < 180; i++) {
    state = stepSpring(state, 1, 120, 18, 1 / 60);
  }
  assert.ok(Math.abs(state.value - 1) < 0.01, `expected value ~1, got ${state.value}`);
  assert.ok(Math.abs(state.velocity) < 0.05);
});

test('computeCountdown handles empty, invalid, past, and future dates', () => {
  assert.equal(computeCountdown('', 1000).active, false);
  assert.equal(computeCountdown('not-a-date', 1000).active, false);
  assert.equal(computeCountdown('2025-01-01T00:00:00Z', Date.parse('2026-01-01T00:00:00Z')).expired, true);

  const now = Date.parse('2026-12-01T00:00:00Z');
  const future = computeCountdown('2026-12-03T04:05:06Z', now);
  assert.equal(future.active, true);
  assert.equal(future.days, '2');
  assert.equal(future.hours, '04');
  assert.equal(future.minutes, '05');
  assert.equal(future.seconds, '06');
});

test('computePressureScale squashes vertically and bulges laterally while clamped', () => {
  const rest = computePressureScale(0);
  assert.equal(rest.sy, 1);
  assert.equal(rest.sx, 1);

  const charged = computePressureScale(1);
  assert.ok(charged.sy < 0.92);
  assert.ok(charged.sx > 1.04);

  const over = computePressureScale(2.5);
  assert.equal(over.sy, charged.sy);
});

test('computeScrollPose returns finite bounded transforms across scroll range', () => {
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    const pose = computeScrollPose(p, false);
    assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.rotY));
    assert.ok(Math.abs(pose.x) <= 1.2);
  }
  const narrow = computeScrollPose(0.5, true);
  assert.ok(Math.abs(narrow.x) <= 0.25);
});
