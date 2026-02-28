const { all, get, run } = require('../db');

async function listEntriesByAccess(actor) {
  if (actor.role === 'admin') {
    return all(
      `SELECT e.id, e.user_id, u.username, e.title, e.content, e.sleep_hours, e.created_at, e.updated_at
       FROM entries e
       JOIN users u ON u.id = e.user_id
       ORDER BY e.id DESC`
    );
  }

  return all(
    `SELECT e.id, e.user_id, u.username, e.title, e.content, e.sleep_hours, e.created_at, e.updated_at
     FROM entries e
     JOIN users u ON u.id = e.user_id
     WHERE e.user_id = ?
     ORDER BY e.id DESC`,
    [actor.id]
  );
}

async function updateEntry(entryId, actor, payload) {
  const updates = [];
  const params = [];

  if (typeof payload.title === 'string') {
    updates.push('title = ?');
    params.push(payload.title);
  }
  if (typeof payload.content === 'string') {
    updates.push('content = ?');
    params.push(payload.content);
  }
  if (typeof payload.sleep_hours === 'number') {
    updates.push('sleep_hours = ?');
    params.push(payload.sleep_hours);
  }

  if (updates.length === 0) {
    return null;
  }

  updates.push(`updated_at = datetime('now')`);

  let result;
  if (actor.role === 'admin') {
    params.push(entryId);
    result = await run(`UPDATE entries SET ${updates.join(', ')} WHERE id = ?`, params);
  } else {
    params.push(entryId, actor.id);
    result = await run(`UPDATE entries SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, params);
  }

  if (result.changes === 0) {
    return null;
  }

  return get('SELECT * FROM entries WHERE id = ?', [entryId]);
}

async function deleteEntry(entryId, actor) {
  if (actor.role === 'admin') {
    const result = await run('DELETE FROM entries WHERE id = ?', [entryId]);
    return result.changes > 0;
  }

  const result = await run('DELETE FROM entries WHERE id = ? AND user_id = ?', [entryId, actor.id]);
  return result.changes > 0;
}

async function getEntryStats(actor) {
  if (actor.role === 'admin') {
    return get(
      `SELECT COUNT(*) AS total_entries,
              ROUND(AVG(sleep_hours), 2) AS average_sleep_hours,
              MIN(sleep_hours) AS min_sleep_hours,
              MAX(sleep_hours) AS max_sleep_hours
       FROM entries`
    );
  }

  return get(
    `SELECT COUNT(*) AS total_entries,
            ROUND(AVG(sleep_hours), 2) AS average_sleep_hours,
            MIN(sleep_hours) AS min_sleep_hours,
            MAX(sleep_hours) AS max_sleep_hours
     FROM entries
     WHERE user_id = ?`,
    [actor.id]
  );
}

module.exports = {
  listEntriesByAccess,
  updateEntry,
  deleteEntry,
  getEntryStats
};
