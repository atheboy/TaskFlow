import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './DashboardPage.module.css';

const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const STATUS_COLOR = { todo: '#4a5568', in_progress: '#3b82f6', done: '#10b981' };
const STATUS_LABEL = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

export default function DashboardPage({ onProjectClick }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className={styles.loading}>
      <span className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className={`${styles.page} fade-up`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Good morning, {user.name.split(' ')[0]} 👋</h1>
          <p className={styles.sub}>Here's what's happening with your projects.</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statIcon} style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6' }}>◫</span>
            <span className={styles.statChange}>Projects</span>
          </div>
          <div className={styles.statVal}>{stats.totalProjects}</div>
          <div className={styles.statLabel}>Total Projects</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statIcon} style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>✓</span>
            <span className={styles.statChange} style={{ color: '#10b981' }}>{stats.completionRate}%</span>
          </div>
          <div className={styles.statVal}>{stats.doneTasks}</div>
          <div className={styles.statLabel}>Tasks Completed</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statIcon} style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>◎</span>
            <span className={styles.statChange} style={{ color: '#f59e0b' }}>Active</span>
          </div>
          <div className={styles.statVal}>{stats.inProgressTasks}</div>
          <div className={styles.statLabel}>In Progress</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statIcon} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>!</span>
            <span className={styles.statChange} style={{ color: '#ef4444' }}>Urgent</span>
          </div>
          <div className={styles.statVal}>{stats.overdueTasks}</div>
          <div className={styles.statLabel}>Overdue</div>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.progressSection}>
          <h3 className={styles.sectionTitle}>Overall Progress</h3>
          <div className={styles.progressCard}>
            <div className={styles.progressHeader}>
              <span>{stats.doneTasks} of {stats.totalTasks} tasks done</span>
              <span className={styles.progressPct}>{stats.completionRate}%</span>
            </div>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${stats.completionRate}%` }} />
            </div>
            <div className={styles.progressBreakdown}>
              {[
                { label: 'To Do', count: stats.todoTasks, color: '#4a5568' },
                { label: 'In Progress', count: stats.inProgressTasks, color: '#3b82f6' },
                { label: 'Done', count: stats.doneTasks, color: '#10b981' },
              ].map(item => (
                <div key={item.label} className={styles.breakdownItem}>
                  <span className={styles.breakdownDot} style={{ background: item.color }} />
                  <span>{item.label}</span>
                  <span className={styles.breakdownCount}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <h3 className={styles.sectionTitle} style={{ marginTop: 24 }}>By Priority</h3>
          <div className={styles.priorityList}>
            {['high', 'medium', 'low'].map(p => {
              const item = stats.byPriority.find(x => x.priority === p);
              const count = item ? item.count : 0;
              const max = Math.max(...stats.byPriority.map(x => x.count), 1);
              return (
                <div key={p} className={styles.priorityRow}>
                  <span className={styles.priorityLabel} style={{ color: PRIORITY_COLOR[p] }}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </span>
                  <div className={styles.priorityBar}>
                    <div className={styles.priorityFill} style={{ width: `${(count / max) * 100}%`, background: PRIORITY_COLOR[p] }} />
                  </div>
                  <span className={styles.priorityCount}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.recentSection}>
          <h3 className={styles.sectionTitle}>Recent Tasks</h3>
          {stats.recentTasks.length === 0 ? (
            <div className={styles.empty}>No tasks yet. Create a project to get started.</div>
          ) : (
            <div className={styles.taskList}>
              {stats.recentTasks.map(task => (
                <div key={task.id} className={styles.taskItem}>
                  <div className={styles.taskDot} style={{ background: task.project_color }} />
                  <div className={styles.taskInfo}>
                    <div className={styles.taskTitle}>{task.title}</div>
                    <div className={styles.taskMeta}>
                      <span style={{ color: task.project_color }}>{task.project_name}</span>
                      <span className={styles.dot}>·</span>
                      <span style={{ color: PRIORITY_COLOR[task.priority] }}>{task.priority}</span>
                    </div>
                  </div>
                  <span className={styles.taskStatus} style={{ color: STATUS_COLOR[task.status], background: STATUS_COLOR[task.status] + '22' }}>
                    {STATUS_LABEL[task.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
