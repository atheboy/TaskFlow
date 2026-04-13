import { useState, useEffect } from 'react';
import { api } from '../api';
import styles from './ProjectsPage.module.css';

const COLORS = ['#3b82f6','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#f97316'];

function ProjectModal({ project, onClose, onSave }) {
  const [form, setForm] = useState({ name: project?.name || '', description: project?.description || '', color: project?.color || '#3b82f6', status: project?.status || 'active' });
  const [loading, setLoading] = useState(false);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.name) return;
    setLoading(true);
    try {
      if (project) await api.updateProject(project.id, form);
      else await api.createProject(form);
      onSave();
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{project ? 'Edit Project' : 'New Project'}</h3>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div className={styles.field}><label>Project Name</label><input placeholder="e.g. Website Redesign" value={form.name} onChange={set('name')} autoFocus /></div>
        <div className={styles.field}><label>Description</label><textarea placeholder="What is this project about?" value={form.description} onChange={set('description')} /></div>
        <div className={styles.field}>
          <label>Color</label>
          <div className={styles.colorPicker}>
            {COLORS.map(c => (
              <button key={c} className={`${styles.colorDot} ${form.color === c ? styles.colorSelected : ''}`} style={{ background: c }} onClick={() => setForm(f => ({ ...f, color: c }))} />
            ))}
          </div>
        </div>
        {project && (
          <div className={styles.field}>
            <label>Status</label>
            <select value={form.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        )}
        <div className={styles.modalActions}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading || !form.name}>
            {loading ? <span className="spinner" /> : (project ? 'Save Changes' : 'Create Project')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage({ onProjectClick }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);

  const load = () => api.getProjects().then(setProjects).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await api.deleteProject(id);
    load();
  };

  const handleEdit = (project, e) => {
    e.stopPropagation();
    setEditProject(project);
    setShowModal(true);
  };

  if (loading) return <div className={styles.loading}><span className="spinner" style={{ width: 32, height: 32 }} /></div>;

  return (
    <div className={`${styles.page} fade-up`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.sub}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditProject(null); setShowModal(true); }}>+ New Project</button>
      </div>

      {projects.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>◫</div>
          <h3>No projects yet</h3>
          <p>Create your first project to start managing tasks.</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Project</button>
        </div>
      ) : (
        <div className={styles.grid}>
          {projects.map(p => {
            const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <div key={p.id} className={styles.card} onClick={() => onProjectClick(p)}>
                <div className={styles.cardBar} style={{ background: p.color }} />
                <div className={styles.cardHeader}>
                  <div className={styles.colorDotDisplay} style={{ background: p.color }} />
                  <div className={styles.cardActions}>
                    <button className={`btn btn-ghost btn-sm ${styles.actionBtn}`} onClick={e => handleEdit(p, e)}>Edit</button>
                    <button className={`btn btn-danger btn-sm ${styles.actionBtn}`} onClick={e => handleDelete(p.id, e)}>Delete</button>
                  </div>
                </div>
                <div className={styles.cardName}>{p.name}</div>
                {p.description && <div className={styles.cardDesc}>{p.description}</div>}
                <div className={styles.cardProgress}>
                  <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${pct}%`, background: p.color }} /></div>
                  <span className={styles.progressText}>{pct}%</span>
                </div>
                <div className={styles.cardFooter}>
                  <span className={styles.taskCount}>{p.task_count} task{p.task_count !== 1 ? 's' : ''}</span>
                  <span className={`${styles.statusBadge} ${styles[p.status]}`}>{p.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <ProjectModal
          project={editProject}
          onClose={() => { setShowModal(false); setEditProject(null); }}
          onSave={() => { setShowModal(false); setEditProject(null); load(); }}
        />
      )}
    </div>
  );
}
