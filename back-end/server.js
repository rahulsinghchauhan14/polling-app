const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const socketIo = require('socket.io');
const http = require('http');

const app = express();
const port = process.env.PORT || 3000;
const server = http.createServer(app);

const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});


app.use(cors({
    origin: "*",
  methods: ["GET", "POST"]
}));
app.use(bodyParser.json());
app.use(express.json());

let polls = JSON.parse(fs.readFileSync(path.join(__dirname, 'polls.json'), 'utf8'));


// Get all polls
app.get('/api/polls', (req, res) => {
  res.json(polls);
});


// Vote on a poll option
app.post('/api/pollById', (req, res) => {
  const pollId = parseInt(req.body.id, 10);
  const poll = polls.find(p => p.id === pollId);
  if (!poll) {
    return res.status(404).send('Poll not found');
  }
  res.json(poll);
});


// Receive vote and emit update via WebSocket
app.post('/api/poll/:id/vote', (req, res) => {
  const pollId = parseInt(req.params.id, 10);
  const { optionId } = req.body;

  const poll = polls.find(p => p.id === pollId);
  if (!poll) return res.status(404).send('Poll not found');

  const option = poll.options.find(o => o.id === optionId);
  if (!option) return res.status(400).send('Invalid option');

  option.votes++;
  poll.totalVotes++;

  // Emit updated poll to all connected clients
  io.emit('voteCast', {
    pollId: poll.id,
    optionId,
    updatedPoll: poll
  });

  res.json(poll);
});


io.on('connection', (socket) => {
  console.log('New client connected');
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});


server.listen(port, () => {
  console.log(`Polling app backend running on port ${port}`);
});
