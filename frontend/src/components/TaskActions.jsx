import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { deleteTask, reopenTask } from '../services/taskService.js';
import { editTaskPath, PATHS, TASK_STATUS } from '../utils/constants.js';
import { buttonClass } from '../utils/styles.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';

/** A completed task is read-only; only a manager can reopen it. */
export default function TaskActions({ task, onReopened }) {
  const { isManager } = useAuth();
  const navigate = useNavigate();
  const [isConfirming, setIsConfirming] = useState(false);
  const removal = useSubmit(async () => {
    await deleteTask(task.id);
    navigate(PATHS.TASKS, { state: { message: 'Task deleted.' } });
  });
  const reopening = useSubmit(async () => {
    await reopenTask(task.id);
    onReopened();
  });

  if (task.status === TASK_STATUS.COMPLETED) {
    return (
      <div className="space-y-3">
        <Alert>{reopening.error}</Alert>
        <p className="text-muted">Completed tasks are read-only until a manager reopens them.</p>
        {isManager && (
          <Button onClick={reopening.submit} disabled={reopening.isSubmitting}>
            {reopening.isSubmitting ? 'Reopening…' : 'Reopen task'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Alert>{removal.error}</Alert>
      {isConfirming ? (
        <div role="group" aria-label="Confirm deletion" className="flex items-center gap-3">
          <span>Delete this task permanently?</span>
          <Button variant="danger" onClick={removal.submit} disabled={removal.isSubmitting}>
            {removal.isSubmitting ? 'Deleting…' : 'Confirm delete'}
          </Button>
          <Button variant="secondary" onClick={() => setIsConfirming(false)}>
            Keep task
          </Button>
        </div>
      ) : (
        <div className="flex gap-3">
          <Link to={editTaskPath(task.id)} className={buttonClass()}>
            Edit task
          </Link>
          <Button variant="danger" onClick={() => setIsConfirming(true)}>
            Delete task
          </Button>
        </div>
      )}
    </div>
  );
}
