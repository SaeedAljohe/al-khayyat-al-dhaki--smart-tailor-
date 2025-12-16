
require('dotenv').config();

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '123',
  server: process.env.DB_SERVER || '192.168.0.196',
  database: process.env.DB_NAME || 'SmartTailorDB',
  options: {
    encrypt: false, // Set to false for local self-signed certs
    trustServerCertificate: true, // true for local dev
    enableArithAbort: true,
    // Use ENV instance if provided. If ENV is not set (undefined), default to SQLEXPRESS.
    // If ENV is explicitly empty string, it will result in '' which we clean up below.
    instanceName: process.env.DB_INSTANCE !== undefined ? process.env.DB_INSTANCE : 'SQLEXPRESS'
  }
};

// If instanceName is an empty string (user cleared it in .env), remove it to use default instance
if (config.options.instanceName === '') {
    delete config.options.instanceName;
}

module.exports = config;
