import { useRef } from 'react';
import './tabs.scss';
import { cx } from '@/utils/class-names';

// Pestañas accesibles (patrón WAI-ARIA): flechas izquierda/derecha cambian de pestaña.
export function Tabs({ label, tabs, active, onChange, children }) {
  const listRef = useRef(null);

  const handleKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const index = tabs.findIndex((tab) => tab.id === active);
    const next = tabs[(index + step + tabs.length) % tabs.length];
    onChange(next.id);
    listRef.current?.querySelector(`#tab-${next.id}`)?.focus();
  };

  return (
    <div className="tabs">
      <div ref={listRef} role="tablist" aria-label={label} className="tabs__list" onKeyDown={handleKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            className={cx('tabs__tab', active === tab.id && 'tabs__tab--active')}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} className="tabs__panel">
        {children}
      </div>
    </div>
  );
}
