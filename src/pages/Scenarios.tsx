import { useEffect, useMemo, useState } from 'react';
import type { Both } from '../../shared/exam';
import { useCloud } from '../clouds/context';
import { areas } from '../clouds/notes';
import { mark, scenariosOf, type Scenario } from '../clouds/scenarios';
import type { Cloud, Service } from '../clouds/types';
import { ServiceBadge } from '../components/Badge';
import { Footer } from '../components/Footer';
import { Icon } from '../engine/icons';
import { t, useLang } from '../i18n';
import { Link } from '../lib/router';
import { markDesign, useProgress } from '../lib/store';

const LEVELS = ['Beginner', 'Builder', 'Industry'];

/** Picks the words of the language being read. */
function useWords() {
  const lang = useLang();
  return (x: Both) => x[lang];
}

/** The scenarios of the cloud being read, once they have loaded. */
function useScenarios(cloud: Cloud) {
  const [list, setList] = useState<Scenario[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    scenariosOf(cloud.id).then(
      (x) => live && setList(x),
      () => live && setFailed(true),
    );
    return () => void (live = false);
  }, [cloud.id]);
  return { list, failed };
}

/* Where a service sits in the picture: in front, doing the work, keeping the data, or around all three. */
const FRONT = new Set([
  'Route 53',
  'CloudFront',
  'API Gateway',
  'Elastic Load Balancing',
  'WAF',
  'Certificate Manager',
  'Front Door',
  'Azure DNS',
  'Application Gateway',
  'Load Balancer',
  'API Management',
  'Web Application Firewall',
  'Static Web Apps',
]);
type Tier = 'front' | 'app' | 'data' | 'flow' | 'guard' | 'run';
function tierOf(s: Service): Tier {
  if (FRONT.has(s.name)) return 'front';
  const area = areas.find((a) => a.name === s.area)?.id;
  if (area === 'compute' || area === 'containers') return 'app';
  if (area === 'storage' || area === 'databases' || area === 'data') return 'data';
  if (area === 'messages') return 'flow';
  if (area === 'operate') return 'run';
  return 'guard';
}
const TIERS: { id: Tier; name: string }[] = [
  { id: 'front', name: 'Front door' },
  { id: 'app', name: 'Does the work' },
  { id: 'data', name: 'Keeps the data' },
  { id: 'flow', name: 'Passes messages' },
  { id: 'guard', name: 'Network and security' },
  { id: 'run', name: 'Builds and watches' },
];

/** The design as an architecture picture: users, then the front door, the work and the data, with the rest around them. */
function Diagram({ names, notes, label }: { names: string[]; notes?: Record<string, string>; label: string }) {
  const cloud = useCloud();
  const services = names.flatMap((n) => cloud.services.filter((s) => s.name === n));
  const of = (tier: Tier) => services.filter((s) => tierOf(s) === tier);
  const card = (s: Service) => (
    <li key={s.name}>
      <ServiceBadge icon={s.icon} cat={s.cat} size={34} />
      <span>
        <strong>{s.name}</strong>
        {notes?.[s.name] && <small>{notes[s.name]}</small>}
      </span>
    </li>
  );
  const box = (tier: Tier) => {
    const list = of(tier);
    return (
      <section className={`tier tier-${tier} ${list.length ? '' : 'empty'}`} aria-label={t(TIERS.find((x) => x.id === tier)!.name)}>
        <h4>{t(TIERS.find((x) => x.id === tier)!.name)}</h4>
        {list.length ? <ul>{list.map(card)}</ul> : <p>{t('Nothing here yet')}</p>}
      </section>
    );
  };
  return (
    <figure className={`diagram ${notes ? 'with-notes' : ''}`} aria-label={label}>
      <div className="flow-row">
        <div className="users">
          <Icon name="users" size={26} />
          <span>{t('Users')}</span>
        </div>
        {box('front')}
        {box('app')}
        {box('data')}
      </div>
      <div className="around">
        {of('flow').length > 0 && box('flow')}
        {box('guard')}
        {box('run')}
      </div>
    </figure>
  );
}

/** A design that is being worked on, kept in this browser so that a reload does not lose it. */
const DRAFTS = 'cloud-in-motion-design-drafts';
interface Draft {
  picked: string[];
  answers: Record<string, number>;
}
function readDraft(key: string): Draft {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFTS) ?? '{}');
    const d = all[key];
    if (d && Array.isArray(d.picked) && d.answers && typeof d.answers === 'object') return d;
  } catch {
    /* A broken or missing draft starts empty. */
  }
  return { picked: [], answers: {} };
}
function writeDraft(key: string, d: Draft) {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFTS) ?? '{}');
    all[key] = d;
    localStorage.setItem(DRAFTS, JSON.stringify(all));
  } catch {
    /* The draft lasts until the page closes. */
  }
}

function Palette({ picked, toggle }: { picked: Set<string>; toggle: (name: string) => void }) {
  const cloud = useCloud();
  const [find, setFind] = useState('');
  const shown = cloud.services.filter((s) => s.name.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <section className="palette" aria-labelledby="palette-title">
      <h3 id="palette-title">{t('{cloud} services', { cloud: cloud.name })}</h3>
      <p className="hint">{t('Pick every service your design needs. Pick one again to take it out.')}</p>
      <label className="find">
        <Icon name="search" size={18} />
        <span className="sr">{t('Find a service')}</span>
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t('Find a service')} />
      </label>
      <div className="palette-list">
        {areas.map((a) => {
          const list = shown.filter((s) => s.area === a.name);
          if (!list.length) return null;
          return (
            <div key={a.id} className="palette-group">
              <h4>{t(a.name)}</h4>
              <ul>
                {list.map((s) => (
                  <li key={s.name}>
                    <button type="button" aria-pressed={picked.has(s.name)} onClick={() => toggle(s.name)} title={s.what}>
                      <ServiceBadge icon={s.icon} cat={s.cat} size={26} />
                      <span>{s.name}</span>
                      {picked.has(s.name) && <Icon name="check" size={16} />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        {!shown.length && <p className="hint">{t('No service has that name.')}</p>}
      </div>
    </section>
  );
}

function Board({ scenario: s, all }: { scenario: Scenario; all: Scenario[] }) {
  const cloud = useCloud();
  const w = useWords();
  const key = `${cloud.id}/${s.id}`;
  const [draft, setDraft] = useState<Draft>(() => readDraft(key));
  const [checked, setChecked] = useState(false);
  const [model, setModel] = useState(false);
  const picked = useMemo(() => new Set(draft.picked), [draft]);
  const result = useMemo(() => mark(s, picked, draft.answers), [s, picked, draft]);
  const best = useProgress().designs[key];
  const next = all[all.indexOf(s) + 1];

  const change = (d: Draft) => {
    setDraft(d);
    writeDraft(key, d);
    setChecked(false);
  };
  const toggle = (name: string) =>
    change({ ...draft, picked: picked.has(name) ? draft.picked.filter((x) => x !== name) : [...draft.picked, name] });
  const check = () => {
    setChecked(true);
    markDesign(key, result.score);
    requestAnimationFrame(() => document.getElementById('design-result')?.focus());
  };
  const serviceOf = (name: string) => cloud.services.find((x) => x.name === name);
  const answered = s.decisions.every((d) => draft.answers[d.id] !== undefined);

  return (
    <main className="page scenario">
      <p className="crumbs">
        <Link to={`/${cloud.id}/scenarios`}>
          <Icon name="left" size={16} /> {t('All scenarios')}
        </Link>
      </p>
      <header className="scenario-head">
        <p className="level-tag">{t(LEVELS[s.level])}</p>
        <h1>{w(s.title)}</h1>
        <p className="who">{w(s.who)}</p>
      </header>

      <div className="scenario-top">
        <section className="brief" aria-labelledby="brief-title">
          <h2 id="brief-title">{t('The brief')}</h2>
          <p>{w(s.brief)}</p>
        </section>
        <section className="needs" aria-labelledby="needs-title">
          <h2 id="needs-title">{t('Your design must')}</h2>
          <ul>
            {result.needs.map(({ need, met }, i) => (
              <li key={i} className={checked ? (met ? 'met' : 'missed') : ''}>
                <span className="need-mark" aria-hidden="true">
                  {checked ? <Icon name={met ? 'check' : 'cross'} size={15} /> : i + 1}
                </span>
                <span>
                  {w(need.text)}
                  {checked && <span className="sr">, {t(met ? 'done' : 'not done yet')}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <h2 className="step-title">
        <span>1</span> {t('Pick the services')}
      </h2>
      <div className="builder">
        <Palette picked={picked} toggle={toggle} />
        <div className="canvas">
          <div className="canvas-head">
            <h3>{t('Your design')}</h3>
            <span>{t('{n} services', { n: picked.size })}</span>
          </div>
          <Diagram names={draft.picked} label={t('Your design')} />
        </div>
      </div>

      <h2 className="step-title">
        <span>2</span> {t('Make the decisions')}
      </h2>
      <div className="decisions">
        {s.decisions.map((d) => {
          const chosen = draft.answers[d.id];
          return (
            <fieldset key={d.id}>
              <legend>{w(d.ask)}</legend>
              {d.options.map((o, i) => {
                const state = checked && chosen === i ? (o.right ? 'right' : 'wrong') : '';
                return (
                  <label key={i} className={`option ${state}`}>
                    <input
                      type="radio"
                      name={`${s.id}-${d.id}`}
                      checked={chosen === i}
                      onChange={() => change({ ...draft, answers: { ...draft.answers, [d.id]: i } })}
                    />
                    <span>
                      {w(o.text)}
                      {state && (
                        <small>
                          <strong>{t(o.right ? 'Right.' : 'Not this one.')}</strong> {w(o.why)}
                        </small>
                      )}
                    </span>
                  </label>
                );
              })}
            </fieldset>
          );
        })}
      </div>

      <div className="check-bar">
        <button type="button" className="btn primary big" onClick={check} disabled={!picked.size}>
          <Icon name="checklist" size={20} /> {t('Check my design')}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => change({ picked: [], answers: {} })}
          disabled={!picked.size && !Object.keys(draft.answers).length}
        >
          <Icon name="retry" size={18} /> {t('Start again')}
        </button>
        {!answered && picked.size > 0 && <p className="hint">{t('Answer the decisions too: they count.')}</p>}
        {best !== undefined && <p className="hint">{t('Your best so far: {n}%', { n: best })}</p>}
      </div>

      {checked && (
        <section
          className={`design-result ${result.passed ? 'passed' : 'failed'}`}
          id="design-result"
          tabIndex={-1}
          aria-labelledby="result-title"
        >
          <div className="result-score">
            <strong>{result.score}%</strong>
            <div>
              <h2 id="result-title">{t(result.passed ? 'Design approved' : 'Not there yet')}</h2>
              <p>
                {t(
                  result.passed
                    ? 'This design does what the customer asked. Compare it with the model design to see what a senior engineer would add.'
                    : 'Some of what the customer asked is missing. Look at the crosses in the list above, change your design and check again.',
                )}
              </p>
            </div>
          </div>
          <ul className="result-lines">
            <li>{t('{n} of {all} needs met', { n: result.needs.filter((x) => x.met).length, all: result.needs.length })}</li>
            <li>
              {t('{n} of {all} decisions right', { n: result.decisions.filter((x) => x.right).length, all: result.decisions.length })}
            </li>
          </ul>
          {result.extra.length > 0 && (
            <div className="extra">
              <h3>{t('Not needed here')}</h3>
              <p className="hint">{t('Each service nobody asked for costs 5 points: it adds cost and work.')}</p>
              <ul>
                {result.extra.map((name) => {
                  const sv = serviceOf(name);
                  return (
                    <li key={name}>
                      {sv && <ServiceBadge icon={sv.icon} cat={sv.cat} size={28} />}
                      <span>
                        <strong>{name}</strong> {s.avoid[name] ? w(s.avoid[name]) : t('Nothing in the brief needs it.')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className="row">
            <button type="button" className="btn" aria-expanded={model} onClick={() => setModel(!model)}>
              <Icon name={model ? 'eye' : 'sitemap'} size={18} /> {t(model ? 'Hide the model design' : 'Show the model design')}
            </button>
            {next && (
              <Link className="btn primary" to={`/${cloud.id}/scenarios/${next.id}`}>
                {t('Next scenario')} <Icon name="right" size={18} />
              </Link>
            )}
          </div>
        </section>
      )}

      {checked && model && (
        <section className="model" aria-labelledby="model-title">
          <h2 id="model-title">{t('The model design')}</h2>
          <p className="hint">{t('One good answer. Real teams argue about details, but each service here is there for a reason.')}</p>
          <Diagram
            names={Object.keys(s.answer)}
            notes={Object.fromEntries(Object.entries(s.answer).map(([k, v]) => [k, w(v)]))}
            label={t('The model design')}
          />
        </section>
      )}
      <Footer />
    </main>
  );
}

function List({ list }: { list: Scenario[] }) {
  const cloud = useCloud();
  const w = useWords();
  const { designs } = useProgress();
  const done = list.filter((s) => (designs[`${cloud.id}/${s.id}`] ?? 0) >= 70).length;
  return (
    <main className="page scenarios">
      <header>
        <h1>{t('{cloud} design scenarios', { cloud: cloud.name })}</h1>
        <p className="lead">
          {t(
            'Jobs like the ones you get at work. Read what the customer needs, pick the {cloud} services, make the design decisions, then check your design.',
            {
              cloud: cloud.name,
            },
          )}
        </p>
        <p className="hint">{t('{n} of {all} designs approved', { n: done, all: list.length })}</p>
      </header>
      {LEVELS.map((level, k) => {
        const mine = list.filter((s) => s.level === k);
        if (!mine.length) return null;
        return (
          <section key={level} className="scenario-level" aria-labelledby={`level-${k}`}>
            <h2 id={`level-${k}`}>
              <span className="route-step">{k + 1}</span> {t(level)}
            </h2>
            <ul className="scenario-cards">
              {mine.map((s) => {
                const best = designs[`${cloud.id}/${s.id}`];
                return (
                  <li key={s.id}>
                    <Link to={`/${cloud.id}/scenarios/${s.id}`}>
                      <span className="who">{w(s.who)}</span>
                      <strong>{w(s.title)}</strong>
                      <span className="brief-short">{w(s.brief).split('. ')[0]}.</span>
                      <span className="card-foot">
                        <span>{t('{n} needs, {d} decisions', { n: s.needs.length, d: s.decisions.length })}</span>
                        <span className={`best ${best === undefined ? '' : best >= 70 ? 'passed' : 'tried'}`}>
                          {best === undefined ? t('Not tried') : t('Best {n}%', { n: best })}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Footer />
    </main>
  );
}

export function Scenarios({ slug }: { slug?: string }) {
  const cloud = useCloud();
  const { list, failed } = useScenarios(cloud);
  if (failed)
    return (
      <main className="page" role="alert">
        <h1>{t('This page did not open')}</h1>
        <p>{t('Your progress is safe. Load the page again, and if that does not help, report it with the button at the bottom.')}</p>
        <Footer />
      </main>
    );
  if (!list) return <main className="page loading" aria-busy="true" />;
  const one = slug ? list.find((s) => s.id === slug) : undefined;
  if (slug && !one)
    return (
      <main className="page missing">
        <h1>{t('There is no such scenario')}</h1>
        <p>
          <Link to={`/${cloud.id}/scenarios`}>{t('All scenarios')}</Link>
        </p>
        <Footer />
      </main>
    );
  return one ? <Board key={one.id} scenario={one} all={list} /> : <List list={list} />;
}
