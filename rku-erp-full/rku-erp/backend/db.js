const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('✅ Connected to SQLite database proxy (instead of PostgreSQL)');

const pool = {
  query: (text, params) => {
    return new Promise((resolve, reject) => {
      // Convert PostgreSQL $1, $2, $3 to ? for SQLite
      let sqliteText = text;
      if (params) {
        for (let i = 1; i <= params.length; i++) {
          sqliteText = sqliteText.replace(new RegExp(`\\$${i}\\b`, 'g'), '?');
        }
      }
      
      // Intercept INSERT/UPDATE/DELETE which might not return rows with db.all if they don't have RETURNING
      // But for simplicity, db.all usually works if it's a SELECT. If it's INSERT/UPDATE, db.all returns []
      db.all(sqliteText, params || [], function(err, rows) {
        if (err) {
          // If the error is about returning, SQLite supports returning in newer versions
          console.error('SQL Error:', sqliteText, params, err);
          return reject(err);
        }
        resolve({ rows: rows || [], rowCount: rows ? rows.length : this.changes });
      });
    });
  },
  connect: () => {
    return Promise.resolve({
      query: pool.query,
      release: () => {}
    });
  },
  on: (event, handler) => {
    if (event === 'connect') handler();
  }
};

module.exports = pool;
