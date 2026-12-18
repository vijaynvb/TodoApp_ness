import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants.js';
import { todayUtc } from '../utils/dates.js';
import { buttonClass, PANEL_CLASS } from '../utils/styles.js';
import { toFormValues } from '../utils/taskPayload.js';
import { validateTask } from '../utils/validation.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import FormField from './FormField.jsx';
import Options from './Options.jsx';

/** Create form when `task` is absent, edit form otherwise. */
export default function TaskForm({ task, submitLabel, cancelPath, onSubmit }) {
  const { isManager } = useAuth();
  const [values, setValues] = useState(() => toFormValues(task));
  const [errors, setErrors] = useState({});
  const { submit, isSubmitting, error } = useSubmit(onSubmit);
  const minDueDate = task ? undefined : todayUtc();

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  function handleSubmit(event) {
    event.preventDefault();
    const problems = validateTask(values, { minDueDate });
    setErrors(problems);
    if (!Object.keys(problems).length) submit(values);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={`${PANEL_CLASS} max-w-2xl space-y-4`}>
      <Alert>{error}</Alert>
      <FormField label="Title" required {...field('title')} />
      <FormField label="Description" as="textarea" rows={4} {...field('description')} />
      <FormField label="Priority" as="select" {...field('priority')}>
        <Options labels={PRIORITY_LABELS} />
      </FormField>
      {task && (
        <FormField label="Status" as="select" {...field('status')}>
          <Options labels={STATUS_LABELS} />
        </FormField>
      )}
      <FormField label="Due date" type="date" required min={minDueDate} {...field('dueDate')} />
      {isManager && (
        <FormField
          label="Assignee ID"
          inputMode="numeric"
          hint={task ? 'Change to reassign the task.' : 'Leave blank to assign it to yourself.'}
          {...field('assigneeId')}
        />
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
        <Link to={cancelPath} className={buttonClass('secondary')}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
