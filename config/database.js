const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Direktorij za SQLite bazu (kreira se automatski ako ne postoji)
const dataDir = path.join(__dirname, '..', 'database');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'app.db');
const db = new Database(dbPath);

// Bolje performanse i integritet podataka
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Inicijalna shema baze - kreira se samo ako tablica ne postoji
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT UNIQUE NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name     TEXT,
    role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
