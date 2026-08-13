const AuditLog = require('../models/AuditLog');

const logAction = async ({ userId, action, entity, entityId, details }) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entity,
      entityId,
      details,
      timestamp: new Date()
    });
  } catch (err) {
    console.error('Failed to log action:', err.message);
  }
};

module.exports = logAction;
