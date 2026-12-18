import { Link } from 'react-router';
import { PRIORITY_LABELS, STATUS_LABELS, taskPath } from '../utils/constants.js';
import { LINK_CLASS } from '../utils/styles.js';
import OverdueBadge from './OverdueBadge.jsx';

const COLUMNS = ['Title', 'Status', 'Priority', 'Due date', 'Assignee ID'];

export default function TaskTable({ tasks, caption }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-panel">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line text-muted">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {tasks.map((task) => (
            <tr key={task.id}>
              <td className="px-4 py-3">
                <Link to={taskPath(task.id)} className={LINK_CLASS}>
                  {task.title}
                </Link>
              </td>
              <td className="px-4 py-3">{STATUS_LABELS[task.status]}</td>
              <td className="px-4 py-3">{PRIORITY_LABELS[task.priority]}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {task.dueDate} {task.isOverdue && <OverdueBadge />}
              </td>
              <td className="px-4 py-3">{task.assigneeId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
