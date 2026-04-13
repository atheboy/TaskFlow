const express = require('express');
const { getDb, runQuery, getOne, getAll, getLastId } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();
router.use(auth);

function syncProjectStatus(db, project_id) {
  const total = getOne(db, 'SELECT COUNT(*) as count FROM tasks WHERE project_id = ?', [project_id]);
  if (!total || total.count === 0) return;
  const done = getOne(db, "SELECT COUNT(*) as count FROM tasks WHERE project_id = ? AND status = 'done'", [project_id]);
  const project = getOne(db, 'SELECT status FROM projects WHERE id = ?', [project_id]);
  if (!project) return;
  if (done.count === total.count) {
    if (project.status !== 'archived') runQuery(db, "UPDATE projects SET status = 'completed' WHERE id = ?", [project_id]);
  } else {
    if (project.status === 'completed') runQuery(db, "UPDATE projects SET status = 'active' WHERE id = ?", [project_id]);
  }
}

router.get('/', async (req, res) => {
  try {
    const { project_id, status, priority, search } = req.query;
    const db = await getDb();
    let sql = `SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.user_id = ?`;
    const params = [req.user.id];
    if (project_id) { sql += ' AND t.project_id = ?'; params.push(project_id); }
    if (status) { sql += ' AND t.status = ?'; params.push(status); }
    if (priority) { sql += ' AND t.priority = ?'; params.push(priority); }
    if (search) { sql += ' AND (t.title LIKE ? OR t.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    sql += ' ORDER BY t.created_at DESC';
    res.json(getAll(db, sql, params));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, due_date, project_id } = req.body;
    if (!title || !project_id) return res.status(400).json({ error: 'Title and project required' });
    const db = await getDb();
    runQuery(db, 'INSERT INTO tasks (title, description, status, priority, due_date, project_id, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)', [title, description || '', status || 'todo', priority || 'medium', due_date || null, project_id, req.user.id]);
    const task = getOne(db, `SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.id = ?`, [getLastId(db)]);
    syncProjectStatus(db, project_id);
    res.json(task);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, due_date, project_id } = req.body;
    const db = await getDb();
    runQuery(db, 'UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?, project_id=? WHERE id=? AND user_id=?', [title, description, status, priority, due_date, project_id, req.params.id, req.user.id]);
    const task = getOne(db, `SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.id = ?`, [req.params.id]);
    syncProjectStatus(db, project_id);
    res.json(task);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const task = getOne(db, 'SELECT project_id FROM tasks WHERE id = ?', [req.params.id]);
    runQuery(db, 'DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (task) syncProjectStatus(db, task.project_id);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
