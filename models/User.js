const db = require('../config/database');

// Sve upite na bazu radimo isključivo kroz pripremljene (parametrizirane) izjave
// kako bismo spriječili SQL injection napade.
const User = {
  create({ username, email, passwordHash, fullName }) {
    const stmt = db.prepare(`
      INSERT INTO users (username, email, password_hash, full_name)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(username, email, passwordHash, fullName || null);
    return info.lastInsertRowid;
  },

  findByUsername(username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  findAll() {
    return db
      .prepare(
        'SELECT id, username, email, full_name, role, created_at FROM users ORDER BY created_at DESC'
      )
      .all();
  },

  updateProfile(id, { email, fullName }) {
    db.prepare('UPDATE users SET email = ?, full_name = ? WHERE id = ?').run(
      email,
      fullName || null,
      id
    );
  },

  updatePassword(id, passwordHash) {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
  },

  updateRole(id, role) {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  },

  delete(id) {
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
  },

  countAdmins() {
    return db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get().count;
  }
};

module.exports = User;
