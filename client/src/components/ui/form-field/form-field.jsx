import './form-field.scss';
import { cx } from '@/utils/class-names';

// Estructura común de los campos: etiqueta enlazada, control y mensaje de error accesible.
export function FormField({ id, label, error, className, children }) {
  return (
    <div className={cx('form-field', className)}>
      <label htmlFor={id} className="form-field__label">
        {label}
      </label>
      {children}
      {error && (
        <span id={`${id}-error`} role="alert" className="form-field__error">
          {error}
        </span>
      )}
    </div>
  );
}

export const errorProps = (id, error) => (error ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {});
