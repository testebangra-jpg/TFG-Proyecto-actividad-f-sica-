import './data-table.scss';
import { cx } from '@/utils/class-names';

const label = (col) => (typeof col.header === 'string' ? col.header : '');

// columns: [{ key, header, render?(row), rowHeader?, className? }]. `caption` es solo para lectores de pantalla.
export function DataTable({ caption, columns, rows, getRowKey, isRowMuted, emptyMessage = 'No hay datos.' }) {
  if (rows.length === 0) return <p className="data-table__empty">{emptyMessage}</p>;
  return (
    <div className="data-table">
      <table className="data-table__table">
        <caption className="data-table__caption">{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className={col.className}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)} className={cx(isRowMuted?.(row) && 'data-table__row--muted')}>
              {columns.map((col) => {
                const content = col.render ? col.render(row) : row[col.key];
                return col.rowHeader ? (
                  <th key={col.key} scope="row" className={col.className} data-label={label(col)}>
                    {content}
                  </th>
                ) : (
                  <td key={col.key} className={col.className} data-label={label(col)}>
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
