import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import AsyncView from '../components/AsyncView.jsx';
import FlashMessage from '../components/FlashMessage.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { listTasks } from '../services/taskService.js';
import { PATHS } from '../utils/constants.js';
import { buttonClass, HEADING_CLASS } from '../utils/styles.js';

export default function TaskListPage() {
  // Filters live in the URL so they survive navigating to a task and back.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const filters = Object.fromEntries(searchParams);
  const request = useAsyncData(
    useCallback(() => listTasks(Object.fromEntries(new URLSearchParams(query))), [query]),
  );

  function changeFilter(name, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <FlashMessage />
      <div className="flex items-center justify-between gap-3">
        <h1 className={HEADING_CLASS}>Tasks</h1>
        <Link to={PATHS.NEW_TASK} className={buttonClass()}>
          New task
        </Link>
      </div>
      <TaskFilters filters={filters} onChange={changeFilter} />
      <AsyncView
        request={request}
        isEmpty={(tasks) => tasks.length === 0}
        emptyMessage={query ? 'No tasks match these filters.' : 'There are no tasks yet.'}
      >
        {(tasks) => <TaskTable tasks={tasks} caption="Tasks" />}
      </AsyncView>
    </>
  );
}
