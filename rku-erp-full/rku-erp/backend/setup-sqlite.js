const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'database.sqlite');
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath); // Delete old to recreate
}

const db = new sqlite3.Database(dbPath);

let schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

schema = schema
  // remove CASCADE from DROP TABLE
  .replace(/DROP TABLE IF EXISTS (.+) CASCADE/g, 'DROP TABLE IF EXISTS $1')
  // SERIAL PRIMARY KEY to INTEGER PRIMARY KEY AUTOINCREMENT
  .replace(/SERIAL PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT')
  // Fix the buggy insert query that misses the 30th value
  .replace(/INDIA', '364710'/g, "INDIA', '364710', NULL")
  // NOW() or CURRENT_DATE/CURRENT_TIMESTAMP defaults
  .replace(/DEFAULT NOW\(\)/g, 'DEFAULT CURRENT_TIMESTAMP')
  .replace(/DEFAULT CURRENT_DATE/g, 'DEFAULT CURRENT_TIMESTAMP')
  // NUMERIC to REAL
  .replace(/NUMERIC\(\d+,\d+\)/g, 'REAL')
  // JSONB/JSON to TEXT
  .replace(/JSONB/g, 'TEXT')
  .replace(/JSON/g, 'TEXT')
  // true/false booleans to 1/0
  .replace(/DEFAULT FALSE/g, 'DEFAULT 0')
  .replace(/DEFAULT TRUE/g, 'DEFAULT 1');

// Split by semi-colon to run queries one by one
const statements = schema.split(';').map(s => s.trim()).filter(s => s.length > 0);

db.serialize(() => {
  statements.forEach((stmt) => {
    db.run(stmt, (err) => {
      if (err) {
        console.error('Error executing statement:');
        console.error(stmt);
        console.error(err.message);
      }
    });
  });
});

db.close(() => {
  console.log('✅ SQLite database setup completed successfully.');
});
