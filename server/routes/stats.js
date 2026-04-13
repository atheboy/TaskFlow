const express = require('express');
const { getDb, getOne, getAll } = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const uid = req.user.id;
    const totalProjects = getOne(db, 'SELECT COUNT(*) as count FROM projects WHERE user_id = ?', [uid]).count;
    const totalTasks = getOne(db, 'SELECT COUNT(*) as count FROM tasks WHERE user_id = ?', [uid]).count;
    const doneTasks = getOne(db, "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'done'", [uid]).count;
    const inProgressTasks = getOne(db, "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'in_progress'", [uid]).count;
    const todoTasks = getOne(db, "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'todo'", [uid]).count;
    const overdueTasks = getOne(db, "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND due_date < date('now') AND status != 'done'", [uid]).count;
    const byPriority = getAll(db, 'SELECT priority, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY priority', [uid]);
    const recentTasks = getAll(db, `SELECT t.*, p.name as project_name, p.color as project_color FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.user_id = ? ORDER BY t.created_at DESC LIMIT 5`, [uid]);
    res.json({ totalProjects, totalTasks, doneTasks, inProgressTasks, todoTasks, overdueTasks, byPriority, recentTasks, completionRate: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0 });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
