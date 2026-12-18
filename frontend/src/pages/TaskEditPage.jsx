import { Navigate, useNavigate } from 'react-router';
import AsyncView from '../components/AsyncView.jsx';
import TaskForm from '../components/TaskForm.jsx';
import { useTask } from '../hooks/useTask.js';
import { updateTask } from '../services/taskService.js';
import { TASK_STATUS, taskPath } from '../utils/constants.js';
import { HEADING_CLASS } from '../utils/styles.js';
import { toUpdatePayload } from '../utils/taskPayload.js';

export default function TaskEditPage() {
  const request = useTask();
  const navigate = useNavigate();

  async function handleUpdate(task, values) {
    const changes = toUpdatePayload(values, task);
    const hasChanges = Object.keys(changes).length > 0;
    if (hasChanges) await updateTask(task.id, changes);
    const message = hasChanges ? 'Task updated.' : 'No changes to save.';
    navigate(taskPath(task.id), { state: { message } });
  }

  return (
    <>
      <h1 className={HEADING_CLASS}>Edit task</h1>
      <AsyncView request={request}>
        {(task) =>
          task.status === TASK_STATUS.COMPLETED ? (
            <Navigate to={taskPath(task.id)} replace />
          ) : (
            <TaskForm
              key={task.id}
              task={task}
              submitLabel="Save changes"
              cancelPath={taskPath(task.id)}
              onSubmit={(values) => handleUpdate(task, values)}
            />
          )
        }
      </AsyncView>
    </>
  );
}
