const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let dbConnection;

module.exports = {
  connectToServer: async function () {
    try {
      await client.connect();
      dbConnection = client.db('blood_donation');
      console.log('Successfully connected to MongoDB.');

      // Ensure indexes specified in requirements
      const { ensureDbIndexes } = require('../dbQueries');
      await ensureDbIndexes();
      console.log('MongoDB Indexes ensured.');
    } catch (error) {
      console.error('MongoDB connection error:', error);
      process.exit(1);
    }
  },

  getDb: function () {
    return dbConnection;
  },
};
