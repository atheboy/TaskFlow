import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import styles from './TasksPage.module.css';
import DatePicker from '../components/DatePicker';

const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const STATUS_COLOR = { todo: '#4a5568', in_progress: '#3b82f6', done: '#10b981' };
const STATUS_LABEL = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

function TaskModal({ task, projects, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    due_date: task?.due_date || '',
    project_id: task?.project_id || (projects[0]?.id || ''),
  });
  const [loading, setLoading] = useState(false);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.title || !form.project_id) return;
    setLoading(true);
    try {
      if (task) await api.updateTask(task.id, form);
      else await api.createTask(form);
      onSave();
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{task ? 'Edit Task' : 'New Task'}</h3>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div className={styles.field}><label>Title *</label><input placeholder="Task title" value={form.title} onChange={set('title')} autoFocus /></div>
        <div className={styles.field}><label>Description</label><textarea placeholder="Optional details..." value={form.description} onChange={set('description')} /></div>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <label>Project *</label>
            <select value={form.project_id} onChange={set('project_id')}>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label>Status</label>
            <select value={form.status} onChange={set('status')}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className={styles.field}><label>Due Date</label><DatePicker value={form.due_date} onChange={val => setForm(f => ({ ...f, due_date: val }))} placeholder="Pick a due date" /></div>
        </div>
        <div className={styles.modalActions}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading || !form.title}>
            {loading ? <span className="spinner" /> : (task ? 'Save' : 'Create Task')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TasksPage({ selectedProject, setSelectedProject }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    project_id: selectedProject?.id || '',
  });

  const setFilter = k => e => setFilters(f => ({ ...f, [k]: e.target.value }));

  const load = useCallback(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.project_id) params.project_id = filters.project_id;
    api.getTasks(params).then(setTasks).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { api.getProjects().then(setProjects); }, []);
  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.deleteTask(id);
    load();
  };

  const handleStatusToggle = async (task) => {
    const next = task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo';
    await api.updateTask(task.id, { ...task, status: next });
    load();
  };

  return (
    <div className={`${styles.page} fade-up`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {selectedProject ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className={styles.projectDot} style={{ background: selectedProject.color }} />
                {selectedProject.name}
              </span>
            ) : 'All Tasks'}
          </h1>
          <p className={styles.sub}>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        <div className={styles.headerActions}>
          {selectedProject && (
            <button className="btn btn-ghost" onClick={() => { setSelectedProject(null); setFilters(f => ({ ...f, project_id: '' })); }}>
              ← All Tasks
            </button>
          )}
          <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }} disabled={projects.length === 0}>
            + New Task
          </button>
        </div>
      </div>

      <div className={styles.filters}>
        <input
          className={styles.searchInput}
          placeholder="Search tasks..."
          value={filters.search}
          onChange={setFilter('search')}
        />
        <select value={filters.status} onChange={setFilter('status')}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={filters.priority} onChange={setFilter('priority')}>
          <option value="">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        {!selectedProject && (
          <select value={filters.project_id} onChange={setFilter('project_id')}>
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
        {(filters.search || filters.status || filters.priority) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ search: '', status: '', priority: '', project_id: selectedProject?.id || '' })}>
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : tasks.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>✓</div>
          <h3>No tasks found</h3>
          <p>{projects.length === 0 ? 'Create a project first, then add tasks.' : 'Create a task to get started.'}</p>
          {projects.length > 0 && <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Task</button>}
        </div>
      ) : (
        <div className={styles.taskList}>
          {tasks.map(task => {
            const isOverdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();
            return (
              <div key={task.id} className={`${styles.taskCard} ${task.status === 'done' ? styles.done : ''}`}>
                <button className={styles.checkBtn} onClick={() => handleStatusToggle(task)} title="Cycle status">
                  <div className={styles.check} style={{ borderColor: STATUS_COLOR[task.status], background: task.status === 'done' ? STATUS_COLOR[task.status] : 'transparent' }}>
                    {task.status === 'done' && <span>✓</span>}
                    {task.status === 'in_progress' && <span style={{ color: '#3b82f6', fontSize: '0.6rem' }}>▶</span>}
                  </div>
                </button>
                <div className={styles.taskMain}>
                  <div className={styles.taskTitle}>{task.title}</div>
                  {task.description && <div className={styles.taskDesc}>{task.description}</div>}
                  <div className={styles.taskMeta}>
                    <span className={styles.projectTag} style={{ color: task.project_color, background: task.project_color + '18' }}>
                      {task.project_name}
                    </span>
                    <span className={styles.priorityTag} style={{ color: PRIORITY_COLOR[task.priority] }}>
                      {task.priority}
                    </span>
                    {task.due_date && (
                      <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
                        {isOverdue ? '⚠ ' : ''}Due {new Date(task.due_date + 'T00:00:00').toLocaleDateString('en-NO', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                </div>
                <div className={styles.taskRight}>
                  <span className={styles.statusBadge} style={{ color: STATUS_COLOR[task.status], background: STATUS_COLOR[task.status] + '22' }}>
                    {STATUS_LABEL[task.status]}
                  </span>
                  <div className={styles.taskActions}>
                    <button className={`btn btn-ghost btn-sm`} onClick={() => { setEditTask(task); setShowModal(true); }}>Edit</button>
                    <button className={`btn btn-danger btn-sm`} onClick={() => handleDelete(task.id)}>Del</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <TaskModal
          task={editTask}
          projects={projects}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={() => { setShowModal(false); setEditTask(null); load(); }}
        />
      )}
    </div>
  );
}

