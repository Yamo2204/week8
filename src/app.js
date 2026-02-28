const express = require('express');
const authRoutes = require('./routes/authRoutes');
const entriesRoutes = require('./routes/entriesRoutes');
const usersRoutes = require('./routes/usersRoutes');

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'Week 8 API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/entries', entriesRoutes);
app.use('/api/users', usersRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
