const test = require('node:test');
const assert = require('node:assert/strict');

const InAppNotification = require('../models/InAppNotification');
const { createIdempotentNotification } = require('../services/routineManagement/reminderService');

test('new in-app reminder notifications start unread', async () => {
  const originalFindOne = InAppNotification.findOne;
  const originalCreate = InAppNotification.create;
  let createdPayload;
  try {
    InAppNotification.findOne = async () => null;
    InAppNotification.create = async (payload) => {
      createdPayload = payload;
      return { _id: 'notification-1', ...payload };
    };

    const result = await createIdempotentNotification({
      userId: 'user-1',
      dedupeKey: 'routine:r1:2027-01-01',
      category: 'morning_skincare',
      title: 'Morning routine',
      message: 'Time for your routine.',
    });

    assert.equal(result.created, true);
    assert.equal(createdPayload.status, 'unread');
    assert.equal(createdPayload.deliveryChannel, 'in_app');
    assert.equal(createdPayload.deliveryStatus, 'delivered');
  } finally {
    InAppNotification.findOne = originalFindOne;
    InAppNotification.create = originalCreate;
  }
});
