const Notification = require('../models/Notification');

let ioInstance = null;

const setIO = (io) => {
  ioInstance = io;
};

const sendNotification = async ({ userId, type, message, link = '' }) => {
  const notification = await Notification.create({ user: userId, type, message, link });

  if (ioInstance) {
    ioInstance.to(userId.toString()).emit('new_notification', notification);
  }

  return notification;
};

module.exports = { setIO, sendNotification };