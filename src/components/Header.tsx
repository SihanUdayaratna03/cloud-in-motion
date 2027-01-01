import { useEffect, useState } from 'react';
import { Icon } from '../engine/icons';
import { Link } from '../lib/router';
import { cloudList } from '../clouds';
import { setLang, t, twinOf, useLang, type Lang } from '../i18n';
import type { Cloud, CloudId } from '../clouds/types';
import { useAccount } from '../lib/account';
import { Search } from './Search';

const NAV = [
  { to: '/notes', label: 'Notes', icon: 'doc', on: ['notes'] },
  { to: '', label: 'Lessons', icon: 'book', on: ['', 'learn'] },
  { to: '/playground', label: 'Playground', icon: 'pulse', on: ['playground'] },
  { to: '/practice', label: 'Practice', icon: 'check', on: ['practice', 'exam'] },
  { to: '/scenarios', label: 'Scenarios', icon: 'sitemap', on: ['scenarios'] },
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
  return `/${to}${area ? `/${area}` : ''}${['reference', 'notes', 'exam', 'scenarios'].includes(area) && slug ? `/${slug}` : ''}`;
}

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path className="m-l" d="M3.500 11.600 15.300 18v11.700L4.300 23.700a1.500 1.500 0 0 1-.8-1.300z" />
      <path className="m-r" d="M28.500 11.600 16.700 18v11.700l11-6a1.500 1.500 0 0 0 .8-1.300z" />
      <path className="m-t" d="M15.300 4.300a1.500 1.500 0 0 1 1.400 0L28 10.400 16 16.900 4 10.400z" />
    </svg>
  );
}

const LANGS: { id: Lang; name: string; short: string; ask: string }[] = [
  { id: 'en', name: 'English', short: 'EN', ask: 'Read this site in English' },
  { id: 'si', name: 'සිංහල', short: 'සිං', ask: 'මේ site එක සිංහලෙන් කියවන්න' },
];

function Language() {
  const lang = useLang();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const choose = async (id: Lang) => {
    if (id === lang) return;
    setState('busy');
    setState((await setLang(id)) ? 'idle' : 'failed');
  };
  return (
    <div className="switch langs" role="group" aria-label={t('Language of the explanations')} aria-busy={state === 'busy'}>
      <Icon name="translate" size={18} />
      {LANGS.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={l.id === lang} aria-label={l.ask} onClick={() => choose(l.id)}>
          <span className="long">{l.name}</span>
          <span className="short">{l.short}</span>
        </button>
      ))}
      {state === 'failed' && (
        <p role="alert" className="lang-failed">
          Sinhala did not load. Check your connection and press it again.
        </p>
      )}
    </div>
  );
}

export function Header({ path, cloud }: { path: string; cloud?: Cloud }) {
  const area = path.split('/').filter(Boolean)[1] ?? '';
  const [open, setOpen] = useState(false);
  const account = useAccount();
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
      <Link className="brand" to="/" aria-label={t('Cloud in Motion, home')}>
        <Mark />
        <span>Cloud in Motion</span>
      </Link>
      <div className="switch" role="group" aria-label={t('Choose a cloud')}>
        {cloudList.map((c) => (
          <Link key={c.id} to={across(path, c.id)} aria-current={c.id === cloud?.id ? 'true' : undefined}>
            {c.name}
          </Link>
        ))}
      </div>
      {cloud ? (
        <nav aria-label={t('Main')}>
          {NAV.map((n) => (
            <Link key={n.to} to={`/${cloud.id}${n.to}`} aria-current={n.on.includes(area) ? 'page' : undefined}>
              <Icon name={n.icon} size={18} />
              <span>{t(n.label)}</span>
            </Link>
          ))}
        </nav>
      ) : (
        <nav aria-label={t('Main')} className="few">
          <Link to="/compare" aria-current={path === '/compare' ? 'page' : undefined}>
            <Icon name="arrows-lr" size={18} />
            <span>{t('Compare')}</span>
          </Link>
        </nav>
      )}
      <div className="tools">
        <Language />
        <button type="button" className="search-open" onClick={() => setOpen(true)} aria-label={t('Search')}>
          <Icon name="search" size={18} />
          <span>{t('Search')}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <Link
          to="/profile"
          className={`square ${account ? 'signed' : ''}`}
          aria-label={account ? t('Your profile: {name}', { name: account.profile.name }) : t('Your progress')}
          title={account ? account.profile.name : t('Your progress')}
          aria-current={path === '/profile' || path === '/progress' ? 'page' : undefined}
        >
          {account ? (
            <span aria-hidden="true">{[...account.profile.name.trim()][0]?.toUpperCase() ?? '?'}</span>
          ) : (
            <Icon name="user" size={18} />
          )}
        </Link>
        <button
          type="button"
          className="square"
          onClick={flip}
          aria-label={theme === 'dark' ? t('Use the light theme') : t('Use the dark theme')}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
      </div>
      {open && <Search cloud={cloud} onClose={() => setOpen(false)} />}
    </header>
  );
}
