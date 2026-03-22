const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectToServer } = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donors');
const requestRoutes = require('./routes/requests');

app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/requests', requestRoutes);

app.get('/', (req, res) => {
  res.send('Blood Donation API');
});

const PORT = process.env.PORT || 5000;

connectToServer().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
