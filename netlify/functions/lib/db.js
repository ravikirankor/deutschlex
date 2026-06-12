const { Pool } = require('pg');

let pool;

function hasDatabaseConfig() {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.PGHOST ||
      process.env.PGDATABASE ||
      process.env.PGUSER ||
      process.env.PGPASSWORD,
  );
}

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;

    pool = new Pool(
      connectionString
        ? {
            connectionString,
            ssl:
              process.env.DATABASE_SSL === 'false'
                ? false
                : { rejectUnauthorized: false },
          }
        : {
            host: process.env.PGHOST || 'localhost',
            port: Number(process.env.PGPORT || 5432),
            database: process.env.PGDATABASE || 'deutschlex',
            user: process.env.PGUSER || 'deutschlex',
            password: process.env.PGPASSWORD || 'deutschlex_dev',
          },
    );
  }

  return pool;
}

async function query(text, params) {
  return getPool().query(text, params);
}

module.exports = {
  hasDatabaseConfig,
  query,
};
