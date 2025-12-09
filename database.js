// database.js
// =============================================================================
// Database connection and configuration.
// Utilizes 'pg' (node-postgres) to manage connection pooling to PostgreSQL.
// =============================================================================

const { Pool } = require('pg');

// Database Configuration
// In a real production app, these values would come from environment variables (process.env)
const dbConfig = {
  user: 'postgres',
  host: 'localhost',
  database: 'recipes_db',
  password: '1234', // Local development password
  port: 5432,
};

// Create a connection pool. This is more efficient than opening a new client for every request.
const pool = new Pool(dbConfig);

// Event listener for unexpected errors on idle clients
pool.on('error', (err, client) => {
  console.error('❌ Unexpected error on idle database client', err);
  process.exit(-1);
});

/**
 * Executes a query against the database.
 * @param {string} text - The SQL query string
 * @param {Array} params - The query parameters
 * @returns {Promise} - The query result
 */
const query = (text, params) => pool.query(text, params);

/**
 * Initializes the database schema.
 * Creates the 'recipes' table if it doesn't already exist.
 */
const initDb = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS recipes (
      id SERIAL PRIMARY KEY,
      cuisine TEXT,
      title TEXT,
      rating REAL,
      prep_time INTEGER,
      cook_time INTEGER,
      total_time INTEGER,
      description TEXT,
      nutrients JSONB,
      serves TEXT
    );
    `;
  try {
    await pool.query(createTableQuery);
    console.log("✅ Database table 'recipes' is ready.");
  } catch (err) {
    console.error("❌ Error initializing database table:", err);
    throw err;
  }
};

module.exports = { query, initDb, pool };
