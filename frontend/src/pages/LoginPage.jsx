import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import Alert from '../components/Alert.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { PATHS } from '../utils/constants.js';
import { HEADING_CLASS, PANEL_CLASS } from '../utils/styles.js';
import { validateLogin } from '../utils/validation.js';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const { submit, isSubmitting, error } = useSubmit(login);

  if (user) {
    const message = `Signed in as ${user.name}.`;
    return <Navigate to={state?.from ?? PATHS.TASKS} replace state={{ message }} />;
  }

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  function handleSubmit(event) {
    event.preventDefault();
    const problems = validateLogin(values);
    setErrors(problems);
    if (!Object.keys(problems).length) submit({ ...values, email: values.email.trim() });
  }

  return (
    <main className="mx-auto max-w-sm p-4 pt-16">
      <form noValidate onSubmit={handleSubmit} className={`${PANEL_CLASS} space-y-4`}>
        <h1 className={HEADING_CLASS}>Sign in</h1>
        <Alert>{error}</Alert>
        <FormField label="Email" type="email" autoComplete="username" {...field('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...field('password')}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}
