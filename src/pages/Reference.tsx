import { useMemo, useState } from 'react';
import { Command } from '../components/Command';
import { Text } from '../components/Text';
import { Link } from '../lib/router';
import { useCloud } from '../clouds/context';
import { t } from '../i18n';
import { Footer } from '../components/Footer';

const TABS = [
  { id: 'glossary', to: '', label: 'Glossary' },
  { id: 'commands', to: '/commands', label: 'Commands' },
];

export function Reference({ tab = 'glossary' }: { tab?: string }) {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const [q, setQ] = useState('');
  const at = TABS.some((x) => x.id === tab) ? tab : 'glossary';
  const has = (...text: string[]) => text.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const terms = useMemo(() => cloud.glossary.filter((g) => has(g.term, g.means)), [q, cloud]);
  const commands = useMemo(() => cloud.commands.filter((c) => has(c.note, c.code)), [q, cloud]);
  const count = at === 'commands' ? commands.length : terms.length;

  return (
    <main className="page reference">
      <h1>{t('{cloud} reference', { cloud: cloud.name })}</h1>
      <div className="ref-bar">
        <nav aria-label={t('Reference sections')}>
          {TABS.map((x) => (
            <Link key={x.id} to={`${base}/reference${x.to}`} keepScroll aria-current={at === x.id ? 'page' : undefined}>
              {t(x.label)}
            </Link>
          ))}
        </nav>
        <input
          type="search"
          placeholder={t('Filter this list')}
          aria-label={t('Filter this list')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {!count && <p className="none">{t('Nothing here matches “{q}”.', { q })}</p>}

      {at === 'glossary' && !!count && (
        <dl className="glossary">
          {terms.map((g) => (
            <div key={g.term}>
              <dt>{g.term}</dt>
              <dd>
                <Text>{g.means}</Text>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {at === 'commands' && !!count && (
        <div className="commands">
          <p>
            <Text>{cloud.commandsNote}</Text>
          </p>
          {commands.map((c) => (
            <Command key={c.note} {...c} />
          ))}
        </div>
      )}
      <Footer />
    </main>
  );
}
