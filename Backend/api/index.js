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

module.exports = async (req, res) => {
  // Always allow CORS preflight and health check without blocking on DB
  if (req.method === 'OPTIONS' || req.url === '/api/health') {
    return app(req, res);
  }

  try {
    await ensureDatabaseConnection();
    return app(req, res);
  } catch (err) {
    console.error('Serverless DB connection error:', err.message);
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).end(
      JSON.stringify({
        success: false,
        message: `Database connection failed: ${err.message}`
      })
    );
  }
};
