const { Pool } = require('pg');
const dbConfig = require('./config/database');

// The pool will use the configuration exported from config/database.js
// This automatically switches between your local and online settings.
const pool = new Pool(dbConfig);

console.log(`Database connection mode: ${process.env.NODE_ENV === 'production' ? 'Online' : 'Local'}`);

module.exports = {
  query: (text, params) => pool.query(text, params),
};