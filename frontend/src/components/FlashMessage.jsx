import { useLocation } from 'react-router';
import Alert from './Alert.jsx';

/** Success message handed over by the page that navigated here. */
export default function FlashMessage() {
  const { state } = useLocation();
  return <Alert tone="success">{state?.message}</Alert>;
}
