// Always produces the same ID regardless of who is sender/receiver
const getConversationId = (userId1, userId2) => {
  return [userId1.toString(), userId2.toString()].sort().join('_');
};

module.exports = getConversationId;