require('dotenv').config();
const app = require('../src/app');
const connectDB = require('../src/config/db');

let connectionPromise = null;

async function ensureDatabaseConnection() {
  if (!connectionPromise) {
    connectionPromise = connectDB().catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  return connectionPromise;
}

function runExpress(req, res) {
  return new Promise((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req, res);
  });
}

module.exports = async (req, res) => {
  if (req.url === '/api/health' || req.url === '/') {
    return runExpress(req, res);
  }

  try {
    await ensureDatabaseConnection();
  } catch (err) {
    console.error('Serverless DB connection error:', err.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        success: false,
        message: 'Database connection failed. Please try again later.'
      })
    );
  }

  return runExpress(req, res);
};
