import AsyncView from '../components/AsyncView.jsx';
import TaskTable from '../components/TaskTable.jsx';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { getOverdue, getSummary } from '../services/reportService.js';
import { STATUS_LABELS } from '../utils/constants.js';
import { HEADING_CLASS, PANEL_CLASS } from '../utils/styles.js';

const hasNoTasks = (summary) => Object.values(summary).every((count) => count === 0);

export default function ReportsPage() {
  const summary = useAsyncData(getSummary);
  const overdue = useAsyncData(getOverdue);

  return (
    <>
      <h1 className={HEADING_CLASS}>Reports</h1>
      <section aria-labelledby="summary-heading" className="space-y-3">
        <h2 id="summary-heading" className="text-lg font-semibold">
          Tasks by status
        </h2>
        <AsyncView request={summary} isEmpty={hasNoTasks} emptyMessage="There are no tasks yet.">
          {(counts) => (
            <dl className="grid gap-3 sm:grid-cols-3">
              {Object.entries(STATUS_LABELS).map(([status, label]) => (
                <div key={status} className={PANEL_CLASS}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-3xl font-semibold">{counts[status]}</dd>
                </div>
              ))}
            </dl>
          )}
        </AsyncView>
      </section>
      <section aria-labelledby="overdue-heading" className="space-y-3">
        <h2 id="overdue-heading" className="text-lg font-semibold">
          Overdue tasks
        </h2>
        <AsyncView
          request={overdue}
          isEmpty={(tasks) => tasks.length === 0}
          emptyMessage="Nothing is overdue."
        >
          {(tasks) => <TaskTable tasks={tasks} caption="Overdue tasks" />}
        </AsyncView>
      </section>
    </>
  );
}
