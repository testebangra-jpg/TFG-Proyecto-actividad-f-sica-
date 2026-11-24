import './button.scss';
import { cx } from '@/utils/class-names';

export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...props }) {
  return <button type={type} className={cx('button', `button--${variant}`, `button--${size}`, className)} {...props} />;
}
