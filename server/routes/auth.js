const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { findUserByEmail, insertUser } = require('../dbQueries');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, bloodGroup, location } = req.body;

    if (!['donor', 'receiver'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      createdAt: new Date(),
    };

    if (role === 'donor') {
      newUser.bloodGroup = bloodGroup;
      newUser.location = location;
      newUser.available = true; // default true for new donors
    }

    const result = await insertUser(newUser);

    const token = jwt.sign(
      { userId: result.insertedId, role: newUser.role, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(201).json({ 
      message: 'User registered successfully', 
      token, 
      user: { 
        id: result.insertedId, 
        name: newUser.name, 
        role: newUser.role, 
        email: newUser.email, 
        bloodGroup: newUser.bloodGroup, 
        location: newUser.location, 
        available: newUser.available 
      } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email, bloodGroup: user.bloodGroup, location: user.location, available: user.available } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
