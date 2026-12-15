import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './AppHeader.module.css';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className={styles.header}>
      <Link to="/dashboard" className={styles.brand}>
        <div className={styles.logo} aria-hidden="true">
          D
        </div>
        <span className={styles.brandName}>DevFlow</span>
      </Link>

      <nav className={styles.nav} aria-label="Primary">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/projects"
          className={({ isActive }) =>
            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
          }
        >
          Projects
        </NavLink>
        <NavLink
          to="/issues"
          className={({ isActive }) =>
            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
          }
        >
          Issues
        </NavLink>
      </nav>

      <div className={styles.headerActions}>
        {user && (
          <span className={styles.userChip} title={user.email}>
            {user.name}
          </span>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={styles.logoutButton}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
