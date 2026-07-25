const cron = require('node-cron');
const Gig = require('../models/Gig');
const { sendNotification } = require('../services/notification.service');

const startDeadlineReminderJob = () => {
  // Runs every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const gigs = await Gig.find({
        'tasks.deadline': { $lte: in24Hours, $gte: now },
        'tasks.reminderSent': false,
        'tasks.isDone': false,
      });

      for (const gig of gigs) {
        for (const task of gig.tasks) {
          const isDueSoon = task.deadline && task.deadline <= in24Hours && task.deadline >= now;
          if (isDueSoon && !task.reminderSent && !task.isDone) {
            if (gig.assignedFreelancer) {
              await sendNotification({
                userId: gig.assignedFreelancer,
                type: 'task_deadline_reminder',
                message: `Task "${task.title}" is due soon`,
                link: `/dashboard/progress/${gig._id}`,
              });
            }
            task.reminderSent = true;
          }
        }
        await gig.save();
      }

      console.log(`[deadline-reminder] checked at ${now.toISOString()}, notified ${gigs.length} gig(s)`);
    } catch (error) {
      console.error('[deadline-reminder] error:', error);
    }
  });

  console.log('Deadline reminder cron job scheduled (runs hourly)');
};

module.exports = startDeadlineReminderJob;