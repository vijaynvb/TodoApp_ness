import Alert from './Alert.jsx';
import Button from './Button.jsx';

/** Shows the loading, error or empty state of a request, else renders its data. */
export default function AsyncView({ request, isEmpty, emptyMessage, children }) {
  const { isLoading, error, data, reload } = request;

  if (isLoading) {
    return (
      <p role="status" className="text-muted">
        Loading…
      </p>
    );
  }
  if (error) {
    return (
      <div className="space-y-3">
        <Alert>{error}</Alert>
        <Button variant="secondary" onClick={reload}>
          Try again
        </Button>
      </div>
    );
  }
  if (isEmpty?.(data)) return <p className="text-muted">{emptyMessage}</p>;
  return children(data);
}
