const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const dbPath = path.join(__dirname, '..', 'data.sqlite');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function callback(err) {
      if (err) {
        reject(err);
        return;
      }
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row || null);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(rows);
    });
  });
}

async function seedUsersIfEmpty() {
  const row = await get('SELECT COUNT(*) AS total FROM users');
  if (row && row.total > 0) {
    return;
  }

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('alice123', 10);

  const admin = await run(
    `INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)` ,
    ['admin', adminHash, 'admin']
  );
  const alice = await run(
    `INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)` ,
    ['alice', userHash, 'user']
  );

  await run(
    `INSERT INTO entries (user_id, title, content, sleep_hours)
     VALUES (?, ?, ?, ?), (?, ?, ?, ?)` ,
    [
      alice.id,
      'Day 1',
      'Studied Node.js and worked on assignment',
      7,
      admin.id,
      'Admin note',
      'Reviewed application logs',
      6
    ]
  );
}

async function initDb() {
  await run('PRAGMA foreign_keys = ON');

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      sleep_hours REAL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await seedUsersIfEmpty();
}

module.exports = {
  run,
  get,
  all,
  initDb
};
