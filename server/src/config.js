const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const NODE_ENV = process.env.NODE_ENV || 'development';

// Load base .env if present
const baseEnvPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(baseEnvPath)) {
  dotenv.config({ path: baseEnvPath });
}

// Overlay environment-specific .env if present
const envPath = path.resolve(__dirname, `../.env.${NODE_ENV}`);
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

module.exports = { NODE_ENV };