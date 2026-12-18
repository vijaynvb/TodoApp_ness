import { buttonClass } from '../utils/styles.js';

export default function Button({ variant, type = 'button', className = '', ...props }) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
