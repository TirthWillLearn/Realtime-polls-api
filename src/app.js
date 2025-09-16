const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/users');
const pollRoutes = require('./routes/polls');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/users', userRoutes);
app.use('/polls', pollRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

module.exports = app;
