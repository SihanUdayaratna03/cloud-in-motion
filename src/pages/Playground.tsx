import { useMemo, useState } from 'react';
import { ServiceBadge } from '../components/Badge';
import { Icon } from '../engine/icons';
import { link, node, plate, scene } from '../engine/scene';
import { Stage } from '../engine/Stage';
import type { Cat, Flow, LinkItem, NodeItem, StageState } from '../engine/types';
import { MAX_AUTO, MISSIONS, simulate, type Design, type Result, type Trouble } from '../lib/sim';
import { t, useLang } from '../i18n';
import { useCloud } from '../clouds/context';
import type { Cloud } from '../clouds/types';

const START: Design = { servers: 1, zones: 1, lb: false, autoscale: false, cdn: false, cache: false, standby: false };
const CALM: Trouble = { server: false, zone: false, db: false };
const RATES = [100, 300, 500, 1000, 2000, 3000, 4000, 6000, 8000, 10000];
const SPOTS: [number, number][] = [
  [6.6, 1.2],
  [8.8, 1.2],
  [6.6, 3.1],
  [8.8, 3.1],
];
const ZONE_D = 4.6;
const STEP = 5.4;

function draw(names: Cloud['play'], d: Design, hurt: Trouble, r: Result) {
  const mid = (d.zones * STEP - (STEP - ZONE_D)) / 2;
  const entry = d.zones === 1 ? 1.2 : mid;
  const plates = [
    plate('region', 1, -0.8, 17.2, d.zones * STEP + 0.9, names.region, 'land'),
    ...Array.from({ length: d.zones }, (_, i) => ({
      ...plate(
        `zone${i}`,
        4.8,
        i * STEP,
        12.6,
        ZONE_D,
        `${names.zone} ${'ABC'[i]}: ${hurt.zone && i === 0 ? t('down') : t('{n} of {all} up', { n: r.alive[i], all: r.started[i] })}`,
        'zone',
      ),
      labelAt: 5,
    })),
  ];
  const nodes: NodeItem[] = [node('users', 'person', -5.6, entry, t('Users'), 'neutral')];
  const links: LinkItem[] = [];
  const down: string[] = [];
  const flows: Flow[] = [];

  if (d.cdn) nodes.push(node('cdn', 'globe', -1.6, entry, names.cdn, 'network'));
  if (d.lb) nodes.push(node('lb', 'block', 2.7, entry, names.lb, 'network', 'fork'));
  nodes.push(node('db', 'db', 15.4, 1.9, names.db, 'database'));
  if (d.cache) nodes.push(node('cache', 'block', 12.1, 1.9, names.cache, 'database', 'bolt'));
  const standbyY = d.zones > 1 ? STEP + 1.9 : 3.9;
  if (d.standby) nodes.push(node('standby', 'db', 15.4, standbyY, t('Standby'), 'database'));
  // Where the servers find their data: after a failover that is the standby, and a lost zone takes the cache with it.
  const home = r.failedOver ? { id: 'standby', y: standbyY } : { id: 'db', y: 1.9 };
  const cached = d.cache && !hurt.zone;
  const target = cached ? { id: 'cache', y: 1.9 } : home;

  const chain = ['users', ...(d.cdn ? ['cdn'] : []), ...(d.lb ? ['lb'] : [])];
  const trunk: string[] = [];
  for (let i = 1; i < chain.length; i++) {
    links.push(link(`t${i}`, chain[i - 1], chain[i]));
    trunk.push(`t${i}`);
  }
  const from = chain[chain.length - 1];

  for (let z = 0; z < d.zones; z++) {
    const show = Math.min(4, r.started[z]);
    for (let i = 0; i < show; i++) {
      const id = `s${z}${i}`;
      nodes.push(node(id, 'server', SPOTS[i][0], z * STEP + SPOTS[i][1], '', 'compute'));
      // The first server is the one that fails.
      const dead = hurt.zone && z === 0 ? true : r.alive[z] < r.started[z] && i === 0;
      if (dead) down.push(id);
    }
    if (!r.started[z]) continue;
    const y = z * STEP + SPOTS[0][1];
    links.push(
      link(
        `in${z}`,
        from,
        `s${z}0`,
        d.zones === 1
          ? undefined
          : [
              [4, mid],
              [4, y],
            ],
      ),
    );
    links.push(
      link(`out${z}`, `s${z}0`, target.id, [
        [10.6, y],
        [10.6, target.y],
      ]),
    );
    const live = r.alive[z] > 0 && (d.lb || z === 0);
    if (live && !r.dbUp) flows.push({ path: [...trunk, `in${z}`, `out${z}`], n: 2, tone: 'bad', stop: 0.94 });
    else if (live) flows.push({ path: [...trunk, `in${z}`, `out${z}`], n: 3, tone: r.ok > 0.999 ? 'ok' : 'data' });
    else if (z === 0 && !r.serverLoad) flows.push({ path: [...trunk, `in${z}`], tone: 'bad', stop: 0.86 });
  }
  if (d.cache) links.push(cached ? link('cachedb', 'cache', home.id, [[12.1, home.y]]) : link('cachedb', 'cache', 'db'));
  if (d.standby) links.push(link('sync', 'db', 'standby'));

  if (hurt.db || hurt.zone) {
    down.push('db');
    if (hurt.zone && d.cache) down.push('cache');
    if (d.standby && d.zones === 1 && hurt.zone) down.push('standby');
  }
  const notes: Record<string, string> = {};
  if (r.failedOver) notes.standby = t('Now the primary');
  if (r.dbLoad > 1) notes[r.failedOver ? 'standby' : 'db'] = t('Full');
  const busy = nodes.find((n) => n.kind === 'server' && !down.includes(n.id));
  if (busy && r.serverLoad > 1 && r.serverLoad < Infinity) notes[busy.id] = t('Overloaded');

  const def = scene(plates, nodes, links);
  const state: StageState = { visible: new Set([...plates, ...nodes, ...links].map((x) => x.id)), down, flows, notes };
  return { def, state };
}

function Toggle({
  on,
  set,
  label,
  note,
  off,
  icon,
  cat,
}: {
  on: boolean;
  set: (v: boolean) => void;
  label: string;
  note: string;
  off?: boolean;
  icon: string;
  cat: Cat;
}) {
  return (
    <label className={`toggle${off ? ' is-off' : ''}`}>
      <input type="checkbox" role="switch" checked={on && !off} disabled={off} onChange={(e) => set(e.target.checked)} />
      <ServiceBadge icon={icon} cat={cat} size={36} />
      <span>
        <strong>{label}</strong>
        <small>{note}</small>
      </span>
      <i aria-hidden="true" />
    </label>
  );
}

function Count({ label, value, min, max, set }: { label: string; value: number; min: number; max: number; set: (n: number) => void }) {
  return (
    <div className="count-row" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={t('Fewer: {what}', { what: label })} disabled={value <= min} onClick={() => set(value - 1)}>
        −
      </button>
      <output>{value}</output>
      <button type="button" aria-label={t('More: {what}', { what: label })} disabled={value >= max} onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}

export function Playground() {
  const cloud = useCloud();
  const names = cloud.play;
  const [d, setD] = useState(START);
  const [hurt, setHurt] = useState(CALM);
  const lang = useLang();
  const [rate, setRate] = useState(1);
  const [won, setWon] = useState<string[]>([]);
  const rps = RATES[rate];
  const r = useMemo(() => simulate(d, hurt, rps), [d, hurt, rps]);
  const { def, state } = useMemo(() => draw(names, d, hurt, r), [names, d, hurt, r, lang]);

  const fresh = MISSIONS.filter((m) => !won.includes(m.id) && m.done(d, hurt, rps, r)).map((m) => m.id);
  if (fresh.length) setWon([...won, ...fresh]);

  const put = (p: Partial<Design>) => setD({ ...d, ...p });
  const hit = (p: Partial<Trouble>) => setHurt({ ...hurt, ...p });
  const pct = r.ok >= 0.9995 ? '100%' : `${Math.floor(r.ok * 1000) / 10}%`;
  const next = MISSIONS.find((m) => !won.includes(m.id));

  return (
    <main className="play">
      <section className="view" aria-label={t('Your design')}>
        <div className="lesson-title">
          <h1>{t('{cloud} playground', { cloud: cloud.name })}</h1>
          <p>{t('Build a web app, send it traffic, then break it.')}</p>
        </div>
        <Stage def={def} state={state} label={`${t('Your design')}: ${t(r.why)}`} maxScale={1.1} />
        <div className={`readout ${r.ok > 0.999 ? 'good' : r.ok > 0.5 ? 'warn' : 'bad'}`}>
          <dl>
            <div className="lead">
              <dt>{t('Requests answered')}</dt>
              <dd>{pct}</dd>
            </div>
            <div>
              <dt>{t('Typical wait')}</dt>
              <dd>{r.served ? `${Math.round(r.latency)} ms` : t('No answer')}</dd>
            </div>
            <div>
              <dt>{t('Servers busy')}</dt>
              <dd>{r.serverLoad ? `${Math.min(100, Math.round(r.serverLoad * 100))}%` : t('None up')}</dd>
            </div>
            <div>
              <dt>{t('Database busy')}</dt>
              <dd>{r.dbUp ? `${Math.min(100, Math.round(r.dbLoad * 100))}%` : t('Down')}</dd>
            </div>
            <div>
              <dt>{t('Cost units')}</dt>
              <dd>{r.cost}</dd>
            </div>
          </dl>
          <p role="status">{t(r.why)}</p>
        </div>
      </section>

      <aside className="panel controls" aria-label={t('Controls')}>
        <div className="panel-body">
          <section>
            <h2>{t('Traffic')}</h2>
            <label className="slider">
              <span>
                <b>{rps.toLocaleString('en-US')}</b> {t('requests a second')}
              </span>
              <input
                type="range"
                min={0}
                max={RATES.length - 1}
                value={rate}
                onChange={(e) => setRate(+e.target.value)}
                aria-valuetext={`${rps} ${t('requests a second')}`}
              />
            </label>
          </section>
          <section>
            <h2>{t('Build')}</h2>
            <Count label={t('Servers')} value={d.servers} min={1} max={6} set={(servers) => put({ servers })} />
            <Count label={t('Zones')} value={d.zones} min={1} max={3} set={(zones) => put({ zones })} />
            <Toggle
              icon="load-balancer"
              cat="network"
              on={d.lb}
              set={(lb) => put({ lb })}
              label={names.lbLong}
              note={t('Shares requests between servers')}
            />
            <Toggle
              icon="server-bolt"
              cat="compute"
              on={d.autoscale}
              off={!d.lb}
              set={(autoscale) => put({ autoscale })}
              label={names.autoscale}
              note={d.lb ? t('Adds servers when busy, up to {n}', { n: MAX_AUTO }) : t('Needs a load balancer first')}
            />
            <Toggle
              icon="globe"
              cat="network"
              on={d.cdn}
              set={(cdn) => put({ cdn })}
              label={names.cdnLong}
              note={t('Answers for images and files near the user')}
            />
            <Toggle
              icon="gauge"
              cat="database"
              on={d.cache}
              set={(cache) => put({ cache })}
              label={names.cacheLong}
              note={t('Remembers common database answers')}
            />
            <Toggle
              icon="database-star"
              cat="database"
              on={d.standby}
              set={(standby) => put({ standby })}
              label={names.standby}
              note={t('A live copy that takes over')}
            />
          </section>
          <section>
            <h2>{t('Break')}</h2>
            <div className="breakers">
              {(
                [
                  ['server', t('A server')],
                  ['zone', `${names.zoneShort} A`],
                  ['db', t('The database')],
                ] as const
              ).map(([k, label]) => (
                <button key={k} type="button" aria-pressed={hurt[k]} onClick={() => hit({ [k]: !hurt[k] })}>
                  <Icon name={hurt[k] ? 'cross' : 'bolt'} size={18} />
                  {label}
                </button>
              ))}
            </div>
          </section>
          {!!r.weak.length && (
            <section>
              <h2>{t('Weak spots')}</h2>
              <ul className="weak">
                {r.weak.map((w) => (
                  <li key={w}>{t(w)}</li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>{t('Missions')}</h2>
            <ul className="missions">
              {MISSIONS.map((m) => (
                <li key={m.id} className={won.includes(m.id) ? 'won' : ''}>
                  <Icon name={won.includes(m.id) ? 'check' : 'play'} size={18} />
                  <span>
                    {t(m.title)}
                    {won.includes(m.id) && <b>{t('Done')}</b>}
                    {m === next && <small>{t(m.hint)}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setD(START);
              setHurt(CALM);
              setRate(1);
            }}
          >
            <Icon name="retry" size={18} /> {t('Start over')}
          </button>
          <p className="fineprint">
            {t(
              'This is a teaching model with round numbers, such as 500 requests a second for each server. It shows cause and effect, not real performance or prices.',
            )}
          </p>
        </div>
      </aside>
    </main>
  );
}
