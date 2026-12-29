import test from 'node:test';
import assert from 'node:assert/strict';
import { flattenTodayRoutines } from './routineSchedule.js';

test('flattenTodayRoutines converts activeRoutines steps into normalized step items', () => {
  const payload = {
    activeRoutines: [
      {
        routineId: 'r-1',
        name: 'Morning Hydration',
        type: 'skincare',
        timeOfDay: 'AM',
        preferredTime: '08:00',
        steps: [
          { stepId: 's-1', title: 'Gentle Cleanser', category: 'Cleanser', status: 'completed' },
          { stepId: 's-2', title: 'Sunscreen', category: 'Sunscreen', status: 'pending' },
        ],
      },
      {
        routineId: 'r-2',
        name: 'Wash Day',
        type: 'haircare',
        timeOfDay: 'wash_day',
        preferredTime: '09:00',
        steps: [
          { stepId: 's-3', title: 'Clarifying Wash', category: 'Shampoo', status: 'skipped' },
        ],
      },
    ],
  };

  const rows = flattenTodayRoutines(payload);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], {
    routineId: 'r-1',
    routineTitle: 'Morning Hydration',
    routineType: 'skincare',
    timeOfDay: 'AM',
    preferredTime: '08:00',
    stepId: 's-1',
    stepTitle: 'Gentle Cleanser',
    category: 'Cleanser',
    status: 'completed',
    completed: true,
  });
  assert.equal(rows[1].completed, false);
  assert.equal(rows[2].routineType, 'haircare');
  assert.equal(rows[2].status, 'skipped');
});

test('flattenTodayRoutines handles empty or legacy items safely', () => {
  assert.deepEqual(flattenTodayRoutines(null), []);
  assert.deepEqual(flattenTodayRoutines({}), []);
  const legacy = [{ stepId: '1', completed: true }];
  assert.deepEqual(flattenTodayRoutines({ items: legacy }), legacy);
});
