import { useAuth } from '../context/AuthContext';
import styles from './Sidebar.module.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'projects', label: 'Projects', icon: '◫' },
  { id: 'tasks', label: 'All Tasks', icon: '✓' },
];

export default function Sidebar({ page, setPage }) {
  const { user, logout } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>⬡</span>
        <span className={styles.logoText}>TaskFlow</span>
      </div>

      <nav className={styles.nav}>
        {NAV.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${page === item.id ? styles.active : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className={styles.bottom}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>{user.name[0].toUpperCase()}</div>
          <div>
            <div className={styles.userName}>{user.name}</div>
            <div className={styles.userEmail}>{user.email}</div>
          </div>
        </div>
        <button className={`btn btn-ghost btn-sm ${styles.logoutBtn}`} onClick={logout}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
