const express = require('express');
const { ObjectId } = require('mongodb');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { getDb } = require('../config/db');

const router = express.Router();

router.use(authenticateToken);

// GET /api/donors - List available donors (with optional bloodGroup and location search)
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;
    const db = getDb();
    const usersCollection = db.collection('users');

    const matchQuery = { role: 'donor', available: true };
    if (bloodGroup) matchQuery.bloodGroup = bloodGroup;
    if (location) matchQuery.location = { $regex: location, $options: 'i' };

    const donors = await usersCollection.aggregate([
      { $match: matchQuery },
      { $project: { password: 0 } }
    ]).toArray();

    res.json(donors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/donors/availability - Toggle available status
router.put('/availability', requireRole('donor'), async (req, res) => {
  try {
    const { available } = req.body;
    const db = getDb();
    await db.collection('users').updateOne(
      { _id: new ObjectId(req.user.userId) },
      { $set: { available: !!available } }
    );
    res.json({ message: 'Availability updated', available: !!available });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/donors/requests - View requests sent to this donor
router.get('/requests', requireRole('donor'), async (req, res) => {
  try {
    const db = getDb();
    const requests = await db.collection('requests').aggregate([
      { $match: { donorId: new ObjectId(req.user.userId) } },
      {
        $lookup: {
          from: 'users',
          localField: 'receiverId',
          foreignField: '_id',
          as: 'receiverDetails'
        }
      },
      {
        $project: {
          status: 1,
          createdAt: 1,
          message: 1,
          receiverDetails: {
            name: 1,
            email: 1
          }
        }
      }
    ]).toArray();

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/donors/requests/:id - Accept or decline a specific request
router.put('/requests/:id', requireRole('donor'), async (req, res) => {
  try {
    const requestId = req.params.id;
    const { status } = req.body;

    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const db = getDb();
    const result = await db.collection('requests').updateOne(
      { 
        _id: new ObjectId(requestId),
        donorId: new ObjectId(req.user.userId) 
      },
      { $set: { status, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Request not found or unauthorized' });
    }

    res.json({ message: `Request form successfully ${status}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
