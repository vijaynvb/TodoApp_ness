import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants.js';
import FormField from './FormField.jsx';
import Options from './Options.jsx';

export default function TaskFilters({ filters, onChange }) {
  return (
    <fieldset className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <legend className="sr-only">Filter tasks</legend>
      <FormField
        label="Status"
        as="select"
        value={filters.status ?? ''}
        onChange={(event) => onChange('status', event.target.value)}
      >
        <option value="">All statuses</option>
        <Options labels={STATUS_LABELS} />
      </FormField>
      <FormField
        label="Priority"
        as="select"
        value={filters.priority ?? ''}
        onChange={(event) => onChange('priority', event.target.value)}
      >
        <option value="">All priorities</option>
        <Options labels={PRIORITY_LABELS} />
      </FormField>
      <label className="flex items-center gap-2 py-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={filters.isOverdue === 'true'}
          onChange={(event) => onChange('isOverdue', event.target.checked ? 'true' : '')}
        />
        Overdue only
      </label>
    </fieldset>
  );
}
