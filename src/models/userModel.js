const bcrypt = require('bcrypt');
const { get, run } = require('../db');

async function findByUsername(username) {
  return get('SELECT id, username, password_hash, role FROM users WHERE username = ?', [username]);
}

async function findPublicById(id) {
  return get('SELECT id, username, role, created_at FROM users WHERE id = ?', [id]);
}

async function isAdmin(userId) {
  const user = await get('SELECT role FROM users WHERE id = ?', [userId]);
  return !!user && user.role === 'admin';
}

async function updateUser(targetUserId, actor, payload) {
  const canUpdate = actor.role === 'admin' || actor.id === targetUserId;
  if (!canUpdate) {
    return null;
  }

  const updates = [];
  const params = [];

  if (payload.username) {
    updates.push('username = ?');
    params.push(payload.username);
  }

  if (payload.password) {
    const hash = await bcrypt.hash(payload.password, 10);
    updates.push('password_hash = ?');
    params.push(hash);
  }

  if (updates.length === 0) {
    return findPublicById(targetUserId);
  }

  params.push(targetUserId);
  await run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
  return findPublicById(targetUserId);
}

module.exports = {
  findByUsername,
  findPublicById,
  isAdmin,
  updateUser
};
