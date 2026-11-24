import './checkbox-field.scss';

export function CheckboxField({ label, ...inputProps }) {
  return (
    <label className="checkbox-field">
      <input type="checkbox" {...inputProps} />
      <span>{label}</span>
    </label>
  );
}
