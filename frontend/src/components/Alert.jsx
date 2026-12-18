const TONES = {
  error: { role: 'alert', classes: 'bg-danger-soft text-danger' },
  success: { role: 'status', classes: 'bg-success-soft text-success' },
};

export default function Alert({ tone = 'error', children }) {
  if (!children) return null;
  const { role, classes } = TONES[tone];
  return (
    <div role={role} className={`rounded-md px-4 py-3 text-sm ${classes}`}>
      {children}
    </div>
  );
}
