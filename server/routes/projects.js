const express = require('express');
const { getDb, runQuery, getOne, getAll, getLastId } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const projects = getAll(db, `SELECT p.*, (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count, (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') as done_count FROM projects p WHERE p.user_id = ? ORDER BY p.created_at DESC`, [req.user.id]);
    res.json(projects);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });
    const db = await getDb();
    runQuery(db, 'INSERT INTO projects (name, description, color, user_id) VALUES (?, ?, ?, ?)', [name, description || '', color || '#3b82f6', req.user.id]);
    res.json(getOne(db, 'SELECT * FROM projects WHERE id = ?', [getLastId(db)]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, description, color, status } = req.body;
    const db = await getDb();
    runQuery(db, 'UPDATE projects SET name=?, description=?, color=?, status=? WHERE id=? AND user_id=?', [name, description, color, status, req.params.id, req.user.id]);
    res.json(getOne(db, 'SELECT * FROM projects WHERE id = ?', [req.params.id]));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb();
    runQuery(db, 'DELETE FROM tasks WHERE project_id = ?', [req.params.id]);
    runQuery(db, 'DELETE FROM projects WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
