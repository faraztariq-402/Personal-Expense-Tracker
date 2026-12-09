require('dotenv').config();
const app = require('../src/app');
const connectDB = require('../src/config/db');

let connectionPromise = null;

module.exports = async (req, res) => {
  if (!connectionPromise) {
    connectionPromise = connectDB().catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  await connectionPromise;
  return app(req, res);
};
