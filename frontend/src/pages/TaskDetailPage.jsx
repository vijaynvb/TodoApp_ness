import { Link, useLocation, useNavigate } from 'react-router';
import AsyncView from '../components/AsyncView.jsx';
import FlashMessage from '../components/FlashMessage.jsx';
import TaskActions from '../components/TaskActions.jsx';
import TaskDetails from '../components/TaskDetails.jsx';
import { useTask } from '../hooks/useTask.js';
import { PATHS } from '../utils/constants.js';
import { LINK_CLASS } from '../utils/styles.js';

export default function TaskDetailPage() {
  const request = useTask();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleReopened() {
    navigate(pathname, { replace: true, state: { message: 'Task reopened.' } });
    request.reload();
  }

  return (
    <>
      <Link to={PATHS.TASKS} className={LINK_CLASS}>
        Back to tasks
      </Link>
      <FlashMessage />
      <AsyncView request={request}>
        {(task) => (
          <>
            <TaskDetails task={task} />
            <TaskActions task={task} onReopened={handleReopened} />
          </>
        )}
      </AsyncView>
    </>
  );
}
