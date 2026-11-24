import './toolbar.scss';
import { cx } from '@/utils/class-names';

export function Toolbar({ className, ...props }) {
  return <div className={cx('toolbar', className)} {...props} />;
}
