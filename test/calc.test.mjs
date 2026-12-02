import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cppAt, oasAt, totalTo, breakEven, analyze } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('CPP 1000 at 65 is 640 at 60 and 1420 at 70 (spec values)', () => {
  near(cppAt(1000, 60), 640); // 60 months early x 0.6% = 36%, so 1000 x 0.64
  near(cppAt(1000, 70), 1420); // 60 months late x 0.7% = 42%, so 1000 x 1.42
  near(cppAt(1000, 65), 1000);
});

test('CPP at 62 is 36 months early, 21.6% less', () => near(cppAt(1000, 62), 784));

test('OAS deferred to 70 gains 36% (60 months x 0.6%)', () => {
  near(oasAt(800, 70), 1088); // 800 x 1.36
  near(oasAt(800, 67), 915.2); // 24 months x 0.6% = 14.4%, 800 x 1.144
  near(oasAt(800, 64), 800); // below 65 is clamped to 65
});

test('lifetime total is monthly payments times months paid', () => {
  near(totalTo(1000, 65, 75), 120000); // 120 payments of 1000
  near(totalTo(640, 60, 65), 38400); // 60 payments of 640
});

test('indexation grows each year after the start: 12 x 1000 then 12 x 1100', () => {
  near(totalTo(1000, 65, 67, 0.1), 25200); // 12000 + 13200
});

test('zero and empty cases give zero, not NaN', () => {
  assert.equal(totalTo(1000, 70, 65), 0); // end before start
  assert.equal(totalTo(0, 65, 90), 0);
  assert.equal(cppAt(-500, 65), 0);
  assert.equal(breakEven(1000, 65, 0, 70), null); // a zero later stream never catches up
});

test('break-even of 60 vs 65 is month 107 after 65 (cumulative 640 x n against 1000 x (n - 60))', () => {
  // 1000t = 640(t + 60) when 360t = 38400, so t = 106.67 and the first whole month is 107
  near(breakEven(640, 60, 1000, 65), 65 + 107 / 12, 1e-6);
});

test('break-even of 65 vs 70 is month 143 after 70 (1420t = 1000(t + 60))', () => {
  near(breakEven(1000, 65, 1420, 70), 70 + 143 / 12, 1e-6);
});

test('realistic comparison to age 85 with OAS at 65', () => {
  const r = analyze({ cpp65: 1000, oas65: 800, oasAge: 65, lifeExp: 85, customAge: 67, indexation: 0, discount: 0 });
  // 60: 640 x 300 months + 192000 OAS; 65: 1000 x 240 + 192000; 70: 1420 x 180 + 192000; 67: 1168 x 216 + 192000
  near(r.options[0].total, 384000);
  near(r.options[1].total, 432000);
  near(r.options[2].total, 447600);
  near(r.options[3].total, 444288);
  near(r.breakEvens[0].age, 65 + 107 / 12, 1e-6);
});

test('all-zero inputs give zeros and no break-even, with no NaN anywhere', () => {
  const r = analyze({ cpp65: 0, oas65: 0, oasAge: 65, lifeExp: 90, customAge: 65, indexation: 2, discount: 0 });
  assert.ok(r.options.every((o) => o.total === 0));
  assert.ok(r.breakEvens.every((b) => b.age === null));
  assert.ok(r.series.every((s) => s.data.every((v) => Number.isFinite(v))));
});
