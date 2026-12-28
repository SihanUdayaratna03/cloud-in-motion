import { useMemo, useState } from 'react';
import { Command } from '../components/Command';
import { Text } from '../components/Text';
import { Link } from '../lib/router';
import { useCloud } from '../clouds/context';
import { Footer } from '../components/Footer';

const TABS = [
  { id: 'services', to: '', label: 'Services' },
  { id: 'glossary', to: '/glossary', label: 'Glossary' },
  { id: 'commands', to: '/commands', label: 'Commands' },
];

export function Reference({ tab = 'services' }: { tab?: string }) {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const [q, setQ] = useState('');
  const at = TABS.some((t) => t.id === tab) ? tab : 'services';
  const has = (...text: string[]) => text.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const services = useMemo(() => cloud.services.filter((s) => has(s.name, s.what, s.when, s.twin, s.area)), [q, cloud]);
  const terms = useMemo(() => cloud.glossary.filter((g) => has(g.term, g.means)), [q, cloud]);
  const commands = useMemo(() => cloud.commands.filter((c) => has(c.note, c.code)), [q, cloud]);
  const count = { services, glossary: terms, commands }[at as 'services']!.length;

  return (
    <main className="page reference">
      <h1>{cloud.name} reference</h1>
      <div className="ref-bar">
        <nav aria-label="Reference sections">
          {TABS.map((t) => (
            <Link key={t.id} to={`${base}/reference${t.to}`} keepScroll aria-current={at === t.id ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <input
          type="search"
          placeholder="Filter this list"
          aria-label="Filter this list"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {!count && <p className="none">Nothing here matches “{q}”.</p>}

      {at === 'services' && !!count && (
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Services">
          <table>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">What it is</th>
                <th scope="col">Reach for it when</th>
                <th scope="col">On {cloud.other}</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.name}>
                  <th scope="row">
                    <i className={`swatch cat-${s.cat}`} aria-hidden="true" />
                    {s.lesson ? <Link to={`${base}/learn/${s.lesson}`}>{s.name}</Link> : s.name}
                    <small>{s.area}</small>
                  </th>
                  <td>{s.what}</td>
                  <td>{s.when}</td>
                  <td>{s.twin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
