import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { clouds } from '../clouds';
import type { CloudId } from '../clouds/types';
import { Badge } from '../components/Badge';
import { Icon } from '../engine/icons';
import { lesson } from '../engine/compact';
import { visibleAt } from '../engine/scene';
import { Stage } from '../engine/Stage';
import type { Cat, Flow, NodeItem, SceneDef, StageState } from '../engine/types';
import { setLang, t, useLang } from '../i18n';
import { Link } from '../lib/router';

/** One click on a shop, followed from the browser to the database and back. */
const { scene } = lesson({
  slug: 'journey',
  title: '',
  group: '',
  blurb: '',
  learn: [],
  plates: `region -4,-16 16x18.6 land Region
za -2.8,-14.6 5.6x11 zone Zone A
zb 5.2,-14.6 5.6x11 zone Zone B`,
  nodes: `you browser:user 4,15 neutral You
dns card:book -3,15 network DNS
edge globe 4,8 network Edge
files bucket 10.6,8 storage Files
lb block:fork 4,0.4 network Balancer
s1 server 0,-6 compute Server
s2 server 8,-6 compute Server
d1 db 0,-12 database Database
d2 db 8,-12 database Standby`,
  links: `you dns
you edge
edge files
edge lb
lb s1 via 4,-2.8 0,-2.8
lb s2 via 4,-2.8 8,-2.8
s1 d1
s2 d2
s1 d2 via 4,-6 4,-12 hold
s2 d1 via 4,-6 4,-12 hold
d1 d2`,
  steps: [{ kind: 'Idea', title: '', body: [], add: '*' }],
  quiz: [],
});
const visible = visibleAt(scene, [{ kind: 'Idea', title: '', body: [], add: [...scene.plates, ...scene.nodes].map((x) => x.id) }], 0);

const NAMES: Record<CloudId, Record<string, string>> = {
  aws: {
    you: 'You',
    dns: 'Route 53',
    edge: 'CloudFront',
    files: 'S3',
    lb: 'Load Balancer',
    s1: 'EC2',
    s2: 'EC2',
    d1: 'RDS',
    d2: 'RDS standby',
  },
  azure: {
    you: 'You',
    dns: 'Azure DNS',
    edge: 'Front Door',
    files: 'Blob Storage',
    lb: 'App Gateway',
    s1: 'Virtual Machine',
    s2: 'Virtual Machine',
    d1: 'Azure SQL',
    d2: 'SQL standby',
  },
};
const LESSONS: Record<CloudId, string[]> = {
  aws: ['route53-cloudfront', 'route53-cloudfront', 'scaling', 'ec2', 'rds', 'web-app'],
  azure: ['front-door', 'front-door', 'scaling', 'virtual-machines', 'azure-sql', 'web-app'],
};
const STOP_ICONS: { icon: string; cat: Cat }[] = [
  { icon: 'signpost', cat: 'network' },
  { icon: 'globe', cat: 'network' },
  { icon: 'load-balancer', cat: 'network' },
  { icon: 'server', cat: 'compute' },
  { icon: 'database', cat: 'database' },
  { icon: 'app', cat: 'neutral' },
];
const STOPS = ['Name', 'Nearest copy', 'Balance', 'Server', 'Data', 'Answer'];
const BREAKABLE = ['s1', 's2', 'd1', 'd2'];
const SECONDS = 3.4;

const way = (route: string, tone?: Flow['tone'], stop?: number, n?: number): Flow => {
  const ids = route.split('>');
  return {
    path: ids.slice(1).map((to, i) => (scene.links.some((l) => l.id === `${ids[i]}-${to}`) ? `${ids[i]}-${to}` : `-${to}-${ids[i]}`)),
    tone,
    stop,
    n,
  };
};

export function Journey() {
  const [cloud, setCloud] = useState<CloudId>('aws');
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [down, setDown] = useState<string[]>([]);
  const lang = useLang();
  const name = NAMES[cloud];

  // After a full trip the same trip starts again with the other cloud's names.
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => {
      if (at < STOPS.length - 1) return setAt(at + 1);
      setAt(0);
      if (!down.length) setCloud(cloud === 'aws' ? 'azure' : 'aws');
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [auto, at, cloud, down]);

  const def: SceneDef = useMemo(
    () => ({ ...scene, nodes: scene.nodes.map((n): NodeItem => ({ ...n, label: t(NAMES[cloud][n.id]) })) }),
    [cloud, lang],
  );

  const trip = useMemo(() => {
    const server = ['s1', 's2'].find((s) => !down.includes(s));
    const data = ['d1', 'd2'].find((d) => !down.includes(d));
    const target = server ?? 's1';
    const store = data ?? 'd1';
    const toServer = `you>edge>lb>${target}`;
    const whole = `${toServer}>${store}`;
    const back = [...whole.split('>')].reverse().join('>');
    const spare = down.length > 0;
    const words = [
      t('You open a shop. {dns} tells the browser where it lives.', name),
      t('{edge} meets you in a city nearby and hands over the pictures from {files}.', name),
      server
        ? t(spare ? 'The {lb} skips the broken part and finds a healthy server.' : 'The {lb} looks for a healthy server.', name)
        : t('The {lb} finds no healthy server at all.', name),
      server
        ? t('A server in zone {zone} runs the shop’s code.', { zone: server === 's1' ? 'A' : 'B' })
        : t('Both servers are down, so the trip ends here. Click one to repair it.'),
      !server
        ? t('Nobody is left to ask the database.')
        : data
          ? data === 'd1'
            ? t('{d1} looks up the price.', name)
            : t('The main database is gone. The standby in the other zone answers instead.')
          : t('Both databases are down. The page opens, but without prices.'),
      !server
        ? t('No page. This is what one more healthy server would have saved.')
        : data
          ? t(
              spare
                ? 'The page is on your screen in a fifth of a second, although something is broken.'
                : 'The page is on your screen, a fifth of a second after the click.',
            )
          : t('Half a page. Click a database to repair it.'),
    ];
    const flows: Flow[][] = [
      [way('you>dns>you')],
      [way('you>edge>you', 'ok', undefined, 2), way('edge>files>edge', 'data')],
      [way(server ? 'you>edge>lb' : 'you>edge>lb', server ? 'ok' : 'bad')],
      [server ? way(toServer) : way(toServer, 'bad', 0.86)],
      [!server ? way(toServer, 'bad', 0.86) : data ? way(whole) : way(whole, 'bad', 0.9)],
      [
        !server
          ? way(toServer, 'bad', 0.86)
          : data
            ? way(`${whole}>${back.split('>').slice(1).join('>')}`, 'ok', undefined, 2)
            : way(whole, 'bad', 0.9),
      ],
    ];
    const spot = ['dns', 'edge', 'lb', target, server ? store : target, 'you'][at];
    const ok = !!server && !!data;
    const note = [
      'Where is shop.lk?',
      'Pictures: here',
      server ? 'Who is healthy?' : 'Nobody left',
      server ? 'Running the code' : 'Down',
      !server ? 'Down' : data ? 'Price: 1,250' : 'Down',
      ok ? 'Page ready' : server ? 'Half a page' : 'Error 503',
    ][at];
    const near: string[][] = [
      ['you', 'dns'],
      ['you', 'edge', 'files'],
      ['edge', 'lb', 's1', 's2'],
      ['lb', 's1', 's2'],
      ['s1', 's2', 'd1', 'd2'],
      ['you', 'edge', 'dns'],
    ];
    return { text: words[at], flows: flows[at], notes: { [spot]: t(note) }, focus: near[at], ok };
  }, [at, down, name, lang]);

  const state: StageState = useMemo(() => {
    const on = new Set(visible);
    trip.flows.forEach((f) => f.path.forEach((p) => on.add(p.replace(/^-/, ''))));
    return { visible: on, focus: trip.focus, flows: trip.flows, notes: trip.notes, down };
  }, [trip, down]);

  const hit = (id: string) => {
    setDown(down.includes(id) ? down.filter((d) => d !== id) : [...down, id]);
    setAuto(false);
    setAt(id.startsWith('s') ? 3 : 4);
  };
  const go = (i: number) => {
    setAt(i);
    setAuto(false);
  };

  return (
    <section className="journey" data-cloud={cloud} aria-label={t('Follow one click through the cloud')}>
      <div className="journey-text">
        <h1>{t('See what happens after you click')}</h1>
        <p>
          {t('{n} animated lessons on AWS and Azure, in English and Sinhala, from your very first login to industry level.', {
            n: clouds.aws.lessons.length + clouds.azure.lessons.length,
          })}
        </p>
        <div className="hero-actions">
          <Link className="btn primary big" data-cloud="aws" to="/aws">
            {t('Learn {cloud}', { cloud: 'AWS' })}
          </Link>
          <Link className="btn primary big" data-cloud="azure" to="/azure">
            {t('Learn {cloud}', { cloud: 'Azure' })}
          </Link>
        </div>
        {lang === 'en' && (
          <button type="button" className="in-sinhala" lang="si" onClick={() => setLang('si')}>
            <Icon name="translate" size={20} />
            පැහැදිලි කිරීම් සිංහලෙන් කියවන්න
          </button>
        )}
      </div>

      <Stage
        def={def}
        state={state}
        label={t('One click on {cloud}: {stop}', { cloud: clouds[cloud].name, stop: t(STOPS[at]) })}
        onPick={hit}
        pickRole="button"
        pickLabel={(id) =>
          BREAKABLE.includes(id)
            ? t(down.includes(id) ? 'Repair {name} in zone {zone}' : 'Break {name} in zone {zone}', {
                name: name[id],
                zone: id.endsWith('1') ? 'A' : 'B',
              })
            : undefined
        }
        follow
        maxScale={1.5}
      />

      <div className="journey-bar">
        <div className="journey-say">
          <p aria-live={auto ? 'off' : 'polite'}>{trip.text}</p>
          <div className="journey-tools">
            <div className="switch" role="group" aria-label={t('Show the names of')}>
              {(['aws', 'azure'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === cloud}
                  onClick={() => {
                    setCloud(c);
                    setAuto(false);
                  }}
                >
                  {t('{cloud} names', { cloud: clouds[c].name })}
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={() => setAuto(!auto)}>
              <Icon name={auto ? 'pause' : 'play'} size={16} />
              {t(auto ? 'Pause' : 'Play')}
            </button>
            {down.length ? (
              <button type="button" className="btn" onClick={() => setDown([])}>
                <Icon name="retry" size={16} />
                {t('Repair all')}
              </button>
            ) : (
              <button type="button" className="btn" onClick={() => hit('s1')}>
                <Icon name="bolt" size={16} />
                {t('Break a server')}
              </button>
            )}
          </div>
        </div>
        <ol className="stops" style={{ '--time': `${SECONDS}s` } as CSSProperties}>
          {STOPS.map((s, i) => (
            <li key={s} className={i < at ? 'past' : i === at ? 'now' : ''}>
              <button type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined}>
                <i key={`${i === at}${auto}${cloud}`} className={i === at && auto ? 'run' : ''} aria-hidden="true" />
                <Badge {...STOP_ICONS[i]} cloud={cloud} size={34} />
                <strong>{t(s)}</strong>
                <span>
                  {[name.dns, name.edge, name.lb, name.s1, name.d1, t(trip.ok ? 'About 0.2 seconds' : 'Something is missing')][i]}
                </span>
              </button>
              {i === at && !auto && <Link to={`/${cloud}/learn/${LESSONS[cloud][i]}`}>{t('Open the lesson')}</Link>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
