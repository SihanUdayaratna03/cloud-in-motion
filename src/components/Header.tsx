import { useEffect, useState } from 'react';
import { Icon } from '../engine/icons';
import { Link } from '../lib/router';
import { cloudList } from '../clouds';
import { twinOf } from '../clouds/twins';
import type { Cloud, CloudId } from '../clouds/types';
import { Search } from './Search';

const NAV = [
  { to: '', label: 'Lessons', icon: 'book', on: ['', 'learn'] },
  { to: '/playground', label: 'Playground', icon: 'pulse', on: ['playground'] },
  { to: '/practice', label: 'Practice', icon: 'check', on: ['practice'] },
  { to: '/reference', label: 'Reference', icon: 'list', on: ['reference'] },
];

/** The same place on the other cloud, as near as there is one. */
function across(path: string, to: CloudId) {
  const [from, area, slug] = path.split('/').filter(Boolean);
  if (from === to || (from !== 'aws' && from !== 'azure')) return `/${to}`;
  if (area === 'learn' || (area === 'practice' && slug)) {
    const twin = twinOf(from, slug);
    return twin ? `/${to}/${area}/${twin.slug}` : `/${to}`;
  }
  return `/${to}${area ? `/${area}` : ''}${area === 'reference' && slug ? `/${slug}` : ''}`;
}

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path className="m-l" d="M4 12l12 6v11L4 23z" />
      <path className="m-r" d="M28 12l-12 6v11l12-6z" />
      <path className="m-t" d="M16 6l12 6-12 6L4 12z" />
    </svg>
  );
}

export function Header({ path, cloud }: { path: string; cloud?: Cloud }) {
  const area = path.split('/').filter(Boolean)[1] ?? '';
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select');
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* The choice lasts until the tab closes. */
    }
  };

  return (
    <header className="top">
      <Link className="brand" to="/">
        <Mark />
        <span>Cloud in Motion</span>
      </Link>
      <div className="switch" role="group" aria-label="Choose a cloud">
        {cloudList.map((c) => (
          <Link key={c.id} to={across(path, c.id)} aria-current={c === cloud ? 'true' : undefined}>
            {c.name}
          </Link>
        ))}
      </div>
      {cloud ? (
        <nav aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.to} to={`/${cloud.id}${n.to}`} aria-current={n.on.includes(area) ? 'page' : undefined}>
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
      ) : (
        <nav aria-label="Main" className="few">
          <Link to="/compare" aria-current={path === '/compare' ? 'page' : undefined}>
            <Icon name="scale" size={18} />
            <span>Compare</span>
          </Link>
        </nav>
      )}
      <div className="tools">
        <button type="button" className="search-open" onClick={() => setOpen(true)} aria-label="Search">
          <Icon name="search" size={18} />
          <span>Search</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button type="button" className="square" onClick={flip} aria-label={`Use the ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
      </div>
      {open && <Search cloud={cloud} onClose={() => setOpen(false)} />}
    </header>
  );
}
