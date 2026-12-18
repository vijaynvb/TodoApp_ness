import { Link } from 'react-router';
import { PATHS } from '../utils/constants.js';
import { HEADING_CLASS, LINK_CLASS } from '../utils/styles.js';

export default function NotFoundPage() {
  return (
    <>
      <h1 className={HEADING_CLASS}>Page not found</h1>
      <Link to={PATHS.TASKS} className={LINK_CLASS}>
        Back to tasks
      </Link>
    </>
  );
}
