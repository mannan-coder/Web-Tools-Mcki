import test from 'node:test';
import assert from 'node:assert/strict';
import { discount, profitMargin, breakEven } from '../src/lib/finance-calculations.mjs';
test('discount normal and boundary cases', () => {
  assert.deepEqual(discount(200, 25), { savings: 50, finalPrice: 150 });
  assert.equal(discount(200, 100).finalPrice, 0);
  assert.equal(discount(200, 0).finalPrice, 200);
  assert.throws(() => discount(200, 101), RangeError);
  assert.throws(() => discount(NaN, 10), RangeError);
});
test('profit margin and loss', () => {
  assert.deepEqual(profitMargin(60, 100), { profit: 40, marginPercent: 40 });
  assert.equal(profitMargin(120, 100).marginPercent, -20);
  assert.throws(() => profitMargin(10, 0), RangeError);
});
test('break even rounds up whole units', () => {
  assert.deepEqual(breakEven(100, 30, 15), { contribution: 15, units: 7, revenue: 210 });
  assert.equal(breakEven(0, 30, 15).units, 0);
  assert.throws(() => breakEven(100, 15, 15), RangeError);
});
