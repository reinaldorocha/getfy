import test from 'node:test';
import assert from 'node:assert/strict';
import { mapCycleItemsToFixedDays } from '../src/modules/fixed-cycle.js';

test('fixed-day mapping assigns cycle rows to available dates and honors configured topic time', () => {
  const rows = [
    { id: 'later', cycle_position: 2, planned_date: null, duration_minutes: 180 },
    { id: 'first', cycle_position: 1, planned_date: null, duration_minutes: 180 },
    { id: 'third', cycle_position: 3, planned_date: null, duration_minutes: 90 },
    { id: 'already-dated', planned_date: '2026-12-08', duration_minutes: 30 },
  ];

  const mapped = mapCycleItemsToFixedDays(rows, {
    startDate: '2026-12-07',
    totalDays: 3,
    weeklyHours: { seg: 2, ter: 0, qua: 2 },
    minutesPerTopic: 60,
  });
  const byId = Object.fromEntries(mapped.map(item => [item.id, item]));

  assert.equal(byId.first.planned_date, '2026-12-07');
  assert.equal(byId.later.planned_date, '2026-12-07');
  assert.equal(byId.later.position, 2);
  assert.equal(byId.third.planned_date, '2026-12-09');
  assert.equal(byId.first.duration_minutes, 60);
  assert.equal(byId['already-dated'].planned_date, '2026-12-08');
});

test('fixed-day mapping leaves cycle rows available when no study days are configured', () => {
  const rows = [{ id: 'cycle', cycle_position: 1, planned_date: null, duration_minutes: 60 }];

  const mapped = mapCycleItemsToFixedDays(rows, {
    startDate: '2026-12-07',
    totalDays: 5,
    weeklyHours: {},
    minutesPerTopic: 60,
  });

  assert.equal(mapped[0].planned_date, null);
});
