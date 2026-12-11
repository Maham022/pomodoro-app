const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://pomodoro-db:27017/pomodoro';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const SessionSchema = new mongoose.Schema({
  user: String,
  topic: String,
  minutes: Number,
  aiTip: String,
  createdAt: { type: Date, default: Date.now }
});
const Session = mongoose.model('Session', SessionSchema);

function generateAiTip(topic, minutes) {
  if (minutes >= 50) return `Deep work on ${topic}! Take a 10-minute walk and hydrate before active recall.`;
  return `Great ${minutes}-min sprint on ${topic}! Summarize 3 key takeaways before your next Pomodoro.`;
}

app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: Arial; max-width: 600px; margin: 40px auto;">
        <h2>AI-Powered Collaborative Pomodoro & Study Tracker (v1.1 - Collab Edition)</h2>
        <input id="user" placeholder="Student Name" />
        <input id="topic" placeholder="Study Topic" />
        <input id="mins" type="number" value="25" />
        <button onclick="logSession()">Complete Pomodoro</button>
        <h3>Team Study Feed & AI Insights:</h3>
        <ul id="feed"></ul>
        <script>
          async function load() {
            const res = await fetch('/api/sessions');
            const data = await res.json();
            document.getElementById('feed').innerHTML = data.map(s => 
              '<li><b>' + s.user + '</b> studied <i>' + s.topic + '</i> (' + s.minutes + 'm) — AI Tip: ' + s.aiTip + '</li>'
            ).join('');
          }
          async function logSession() {
            await fetch('/api/sessions', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                user: document.getElementById('user').value || 'Student',
                topic: document.getElementById('topic').value || 'DevOps',
                minutes: Number(document.getElementById('mins').value)
              })
            });
            load();
          }
          load();
        </script>
      </body>
    </html>
  `);
});

app.get('/api/sessions', async (req, res) => {
  const sessions = await Session.find().sort({ createdAt: -1 }).limit(10);
  res.json(sessions);
});

app.post('/api/sessions', async (req, res) => {
  const { user, topic, minutes } = req.body;
  const session = new Session({ user, topic, minutes, aiTip: generateAiTip(topic, minutes) });
  await session.save();
  res.json(session);
});

app.listen(3000, () => console.log('Pomodoro App running on port 3000'));