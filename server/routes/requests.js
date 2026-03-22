const express = require('express');
const { ObjectId } = require('mongodb');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { getDb } = require('../config/db');

const router = express.Router();

router.use(authenticateToken);
router.use(requireRole('receiver'));

// POST /api/requests - send a donation request to a donor
router.post('/', async (req, res) => {
  try {
    const { donorId, message } = req.body;

    if (!donorId) {
      return res.status(400).json({ message: 'donorId is required.' });
    }

    const db = getDb();
    
    const existingRequest = await db.collection('requests').findOne({
      receiverId: new ObjectId(req.user.userId),
      donorId: new ObjectId(donorId),
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request for this donor.' });
    }

    const newRequest = {
      receiverId: new ObjectId(req.user.userId),
      donorId: new ObjectId(donorId),
      message: message || '',
      status: 'pending',
      createdAt: new Date(),
    };

    const result = await db.collection('requests').insertOne(newRequest);

    res.status(201).json({ message: 'Request sent successfully', requestId: result.insertedId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/requests/my - view own requests with status
router.get('/my', async (req, res) => {
  try {
    const db = getDb();
    const myRequests = await db.collection('requests').aggregate([
      { $match: { receiverId: new ObjectId(req.user.userId) } },
      {
        $lookup: {
          from: 'users',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donorDetails'
        }
      },
      {
        $project: {
          status: 1,
          createdAt: 1,
          message: 1,
          donorDetails: {
            name: 1,
            email: 1,
            bloodGroup: 1,
            location: 1
          }
        }
      }
    ]).toArray();

    res.json(myRequests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
