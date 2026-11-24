import './alert.scss';
import { cx } from '@/utils/class-names';

const ROLES = { error: 'alert', warning: 'alert', success: 'status', info: 'status' };

export function Alert({ variant = 'info', className, children }) {
  return (
    <div role={ROLES[variant]} className={cx('alert', `alert--${variant}`, className)}>
      {children}
    </div>
  );
}
