require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const initSocket = require('./sockets/socket');
const { setIO } = require('./services/notification.service');
const startDeadlineReminderJob = require('./jobs/deadlineReminder.job');

connectDB();
startDeadlineReminderJob();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*', // fine for local dev; restrict this in production
    methods: ['GET', 'POST'],
  },
});
app.set('io', io); 
initSocket(io);
setIO(io);
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});