import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import TasksPage from './pages/TasksPage';
import Sidebar from './components/Sidebar';
import styles from './App.module.css';

export default function App() {
  const { user } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);

  if (!user) return <AuthPage />;

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setPage('tasks');
  };

  return (
    <div className={styles.layout}>
      <Sidebar page={page} setPage={setPage} />
      <main className={styles.main}>
        {page === 'dashboard' && <DashboardPage onProjectClick={handleProjectClick} />}
        {page === 'projects' && <ProjectsPage onProjectClick={handleProjectClick} />}
        {page === 'tasks' && <TasksPage selectedProject={selectedProject} setSelectedProject={setSelectedProject} />}
      </main>
    </div>
  );
}
