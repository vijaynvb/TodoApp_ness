import { NavLink, Outlet } from 'react-router';
import Button from '../components/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { PATHS } from '../utils/constants.js';

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand text-on-brand' : 'text-muted'}`;

export default function AppLayout() {
  const { user, isManager, logout } = useAuth();

  return (
    <>
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 p-4">
          <nav aria-label="Main" className="flex gap-2">
            <NavLink to={PATHS.TASKS} end className={navClass}>
              Tasks
            </NavLink>
            {isManager && (
              <NavLink to={PATHS.REPORTS} className={navClass}>
                Reports
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted">
              {user.name} (ID {user.id})
            </span>
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-4">
        <Outlet />
      </main>
    </>
  );
}
