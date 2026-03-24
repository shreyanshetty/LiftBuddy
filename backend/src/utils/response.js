function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    bodyweight: user.bodyweight,
    goals: user.goals,
    lastSyncedAt: user.lastSyncedAt,
    createdAt: user.createdAt,
  };
}

module.exports = {
  sanitizeUser,
};
