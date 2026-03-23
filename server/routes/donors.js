const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { 
  getAvailableDonors, 
  updateDonorAvailability, 
  getRequestsSentToDonor, 
  updateRequestStatusByDonor 
} = require('../dbQueries');

const router = express.Router();

router.use(authenticateToken);

// GET /api/donors - List available donors (with optional bloodGroup and location search)
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;
    const donors = await getAvailableDonors(bloodGroup, location);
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
    await updateDonorAvailability(req.user.userId, available);
    res.json({ message: 'Availability updated', available: !!available });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/donors/requests - View requests sent to this donor
router.get('/requests', requireRole('donor'), async (req, res) => {
  try {
    const requests = await getRequestsSentToDonor(req.user.userId);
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

    const result = await updateRequestStatusByDonor(requestId, req.user.userId, status);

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
