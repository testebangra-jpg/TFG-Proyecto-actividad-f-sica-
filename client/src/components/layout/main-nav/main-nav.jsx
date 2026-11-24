import { NavLink } from 'react-router-dom';
import { Icon } from '@/components/ui/icon/icon';
import './main-nav.scss';

export function MainNav({ links }) {
  return (
    <nav aria-label="Principal" className="main-nav">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} className="main-nav__link">
          <Icon name={link.icon} />
          <span className="main-nav__label main-nav__label--long">{link.label}</span>
          <span className="main-nav__label main-nav__label--short" aria-hidden="true">
            {link.shortLabel}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}
