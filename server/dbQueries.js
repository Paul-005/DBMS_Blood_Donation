const { ObjectId } = require('mongodb');
const { getDb } = require('./config/db');

// --- User & Auth Queries ---

async function findUserByEmail(email) {
  const db = getDb();
  return await db.collection('users').findOne({ email });
}

async function insertUser(newUser) {
  const db = getDb();
  return await db.collection('users').insertOne(newUser);
}

// Ensure indexes
async function ensureDbIndexes() {
  const db = getDb();
  await db.collection('users').createIndex({ bloodGroup: 1, location: 1 });
  await db.collection('requests').createIndex({ receiverId: 1, donorId: 1 });
}

// --- Donor Queries ---

async function getAvailableDonors(bloodGroup, location) {
  const db = getDb();
  const matchQuery = { role: 'donor', available: true };
  if (bloodGroup) matchQuery.bloodGroup = bloodGroup;
  if (location) matchQuery.location = { $regex: location, $options: 'i' };

  return await db.collection('users').aggregate([
    { $match: matchQuery },
    { $project: { password: 0 } }
  ]).toArray();
}

async function updateDonorAvailability(userId, isAvailable) {
  const db = getDb();
  return await db.collection('users').updateOne(
    { _id: new ObjectId(userId) },
    { $set: { available: !!isAvailable } }
  );
}

// --- Request Queries ---

async function getRequestsSentToDonor(donorId) {
  const db = getDb();
  return await db.collection('requests').aggregate([
    { $match: { donorId: new ObjectId(donorId) } },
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
          email: 1,
          phone: 1
        }
      }
    }
  ]).toArray();
}

async function updateRequestStatusByDonor(requestId, donorId, status) {
  const db = getDb();
  return await db.collection('requests').updateOne(
    { 
      _id: new ObjectId(requestId),
      donorId: new ObjectId(donorId) 
    },
    { $set: { status, updatedAt: new Date() } }
  );
}

async function checkPendingRequestExists(receiverId, donorId) {
  const db = getDb();
  return await db.collection('requests').findOne({
    receiverId: new ObjectId(receiverId),
    donorId: new ObjectId(donorId),
    status: 'pending'
  });
}

async function insertRequest(newRequest) {
  const db = getDb();
  return await db.collection('requests').insertOne(newRequest);
}

async function getRequestsSentByReceiver(receiverId) {
  const db = getDb();
  return await db.collection('requests').aggregate([
    { $match: { receiverId: new ObjectId(receiverId) } },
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
          phone: 1,
          bloodGroup: 1,
          location: 1
        }
      }
    }
  ]).toArray();
}

module.exports = {
  findUserByEmail,
  insertUser,
  getAvailableDonors,
  updateDonorAvailability,
  getRequestsSentToDonor,
  updateRequestStatusByDonor,
  checkPendingRequestExists,
  insertRequest,
  getRequestsSentByReceiver,
  ensureDbIndexes
};
