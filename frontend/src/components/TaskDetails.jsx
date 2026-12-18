import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants.js';
import { formatDateTime } from '../utils/dates.js';
import { PANEL_CLASS } from '../utils/styles.js';
import OverdueBadge from './OverdueBadge.jsx';

export default function TaskDetails({ task }) {
  const rows = [
    ['Status', STATUS_LABELS[task.status]],
    ['Priority', PRIORITY_LABELS[task.priority]],
    ['Due date', task.dueDate],
    ['Assignee ID', task.assigneeId],
    ['Created', formatDateTime(task.createdAt)],
    ['Last updated', formatDateTime(task.updatedAt)],
  ];

  return (
    <article className={`${PANEL_CLASS} space-y-4`}>
      <h1 className="text-2xl font-semibold break-words">
        {task.title}
        {task.isOverdue && <OverdueBadge />}
      </h1>
      <p className="whitespace-pre-wrap break-words">
        {task.description || <span className="text-muted">No description.</span>}
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([term, detail]) => (
          <div key={term}>
            <dt className="text-sm text-muted">{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
