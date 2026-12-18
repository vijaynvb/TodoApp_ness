import { useNavigate } from 'react-router';
import TaskForm from '../components/TaskForm.jsx';
import { createTask } from '../services/taskService.js';
import { PATHS, taskPath } from '../utils/constants.js';
import { HEADING_CLASS } from '../utils/styles.js';
import { toCreatePayload } from '../utils/taskPayload.js';

export default function TaskCreatePage() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const task = await createTask(toCreatePayload(values));
    navigate(taskPath(task.id), { state: { message: 'Task created.' } });
  }

  return (
    <>
      <h1 className={HEADING_CLASS}>New task</h1>
      <TaskForm submitLabel="Create task" cancelPath={PATHS.TASKS} onSubmit={handleCreate} />
    </>
  );
}
