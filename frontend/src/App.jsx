import { Route, Routes } from 'react-router';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import TaskCreatePage from './pages/TaskCreatePage.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';
import TaskEditPage from './pages/TaskEditPage.jsx';
import TaskListPage from './pages/TaskListPage.jsx';
import { PATHS, ROLES } from './utils/constants.js';

export default function App() {
  return (
    <Routes>
      <Route path={PATHS.LOGIN} element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path={PATHS.TASKS} element={<TaskListPage />} />
          <Route path={PATHS.NEW_TASK} element={<TaskCreatePage />} />
          <Route path={PATHS.TASK} element={<TaskDetailPage />} />
          <Route path={PATHS.EDIT_TASK} element={<TaskEditPage />} />
          <Route element={<ProtectedRoute role={ROLES.MANAGER} />}>
            <Route path={PATHS.REPORTS} element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
