import { useEffect, useMemo, useRef, useState } from 'react';
import type { Both } from '../../shared/exam';
import { useCloud } from '../clouds/context';
import { areas } from '../clouds/notes';
import { mark, scenariosOf, type Scenario } from '../clouds/scenarios';
import type { Cloud, Service } from '../clouds/types';
import { ServiceBadge } from '../components/Badge';
import { Footer } from '../components/Footer';
import { Icon } from '../engine/icons';
import { Stage } from '../engine/Stage';
import { autoPlace, boardAnswers, drawBoard, freeSlot, inZone, NETWORKS, spotsFor, type Names, type Placed, type Spot } from '../lib/board';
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

/** The names on the board, in the language being read. */
function useNames(): Names {
  const cloud = useCloud();
  useLang();
  return {
    edge: t('Internet and edge'),
    region: cloud.play.region,
    zone: cloud.play.zone,
    publicNet: t('Public subnet'),
    privateNet: t('Private subnet'),
    managed: t('Run for you by {cloud}', { cloud: cloud.name }),
    account: t('Across the whole account'),
    users: t('Users'),
  };
}

function placeName(spot: Spot, n: Names) {
  if (spot === 'edge') return n.edge;
  if (spot === 'managed') return n.managed;
  if (spot === 'account') return n.account;
  const [kind, zone] = spot.split('-');
  return `${n.zone} ${zone.toUpperCase()}, ${kind === 'public' ? n.publicNet : n.privateNet}`;
}

/** The design in 3D, drawn like the lessons. While a service is being placed, markers show where it may go. */
function Board3D({
  placed,
  network,
  placing,
  label,
  onSlot,
  onNode,
}: {
  placed: Placed[];
  network: boolean;
  placing?: Service;
  label: string;
  onSlot?: (spot: Spot, slot: number) => void;
  onNode?: (id: string) => void;
}) {
  const cloud = useCloud();
  const names = useNames();
  const { def, visible, flows, ids } = useMemo(
    () => drawBoard(cloud, placed, network, names, placing),
    [cloud, placed, network, names, placing],
  );
  const pick = (id: string) => {
    if (id.startsWith('slot|')) {
      const [spot, slot] = id.slice(5).split(':');
      onSlot?.(spot as Spot, Number(slot));
    } else if (ids[id]) onNode?.(id);
  };
  const pickLabel = (id: string) => {
    if (id.startsWith('slot|') && placing)
      return t('Place {name} here: {place}', { name: placing.name, place: placeName(id.slice(5).split(':')[0] as Spot, names) });
    if (ids[id] && onNode)
      return t('{name}, in {place}. Choose to move or remove it.', { name: ids[id], place: placeName(id.split(':')[0] as Spot, names) });
    return undefined;
  };
  const box = useRef<HTMLDivElement>(null);
  // On a phone the board is wider than the screen: start in the middle of it.
  useEffect(() => {
    const el = box.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  return (
    <div className={`board-stage ${placing ? 'placing' : ''}`} ref={box}>
      <Stage
        def={def}
        state={{ visible, flows }}
        label={label}
        onPick={onSlot || onNode ? pick : undefined}
        pickLabel={pickLabel}
        pickRole="button"
        maxScale={1}
        follow={false}
        turnable
      />
    </div>
  );
}

/** A design that is being worked on, kept in this browser so that a reload does not lose it. */
const DRAFTS = 'cloud-in-motion-design-drafts';
interface Draft {
  placed: Placed[];
  network: boolean;
  answers: Record<string, number>;
}
function readDraft(key: string): Draft {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFTS) ?? '{}');
    const d = all[key];
    if (d && Array.isArray(d.placed) && d.answers && typeof d.answers === 'object')
      return { placed: d.placed, network: !!d.network, answers: d.answers };
  } catch {
    /* A broken or missing draft starts empty. */
  }
  return { placed: [], network: false, answers: {} };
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

function Palette({
  count,
  network,
  placing,
  choose,
}: {
  count: (name: string) => number;
  network: boolean;
  placing?: string;
  choose: (s: Service) => void;
}) {
  const cloud = useCloud();
  const [find, setFind] = useState('');
  const shown = cloud.services.filter((s) => s.name.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <section className="palette" aria-labelledby="palette-title">
      <h3 id="palette-title">{t('{cloud} services', { cloud: cloud.name })}</h3>
      <p className="hint">
        {t('Choose a service, then choose where it goes on the board. Servers and databases go in a zone, so add the network first.')}
      </p>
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
                {list.map((s) => {
                  const n = NETWORKS.has(s.name) ? Number(network) : count(s.name);
                  return (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={placing === s.name || n > 0}
                        className={placing === s.name ? 'placing' : ''}
                        onClick={() => choose(s)}
                        title={s.what}
                      >
                        <ServiceBadge icon={s.icon} cat={s.cat} size={26} />
                        <span>{s.name}</span>
                        {n > 1 && <b className="count">{n}</b>}
                        {n === 1 && <Icon name="check" size={16} />}
                      </button>
                    </li>
                  );
                })}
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
  const [placing, setPlacing] = useState<Service>();
  const [chosen, setChosen] = useState<string>();
  const [say, setSay] = useState('');
  const names = useNames();
  const serviceOf = (name: string) => cloud.services.find((x) => x.name === name);
  // What counts: every service on the board that can be seen, and the network if it is there.
  const shown = useMemo(() => draft.placed.filter((p) => draft.network || !inZone(p.spot)), [draft]);
  const picked = useMemo(
    () => new Set([...shown.map((p) => p.name), ...(draft.network ? [cloud.services.find((x) => NETWORKS.has(x.name))!.name] : [])]),
    [shown, draft.network, cloud],
  );
  const answers = useMemo(() => ({ ...draft.answers, ...boardAnswers(s, cloud, shown) }), [draft.answers, s, cloud, shown]);
  const result = useMemo(() => mark(s, picked, answers), [s, picked, answers]);
  const model = useMemo(() => autoPlace(s, cloud, Object.keys(s.answer)), [s, cloud]);
  const modelNetwork = Object.keys(s.answer).some((n) => NETWORKS.has(n));
  const [showModel, setShowModel] = useState(false);
  const best = useProgress().designs[key];
  const next = all[all.indexOf(s) + 1];

  // Every change to the board can be taken back, and put back again.
  const [past, setPast] = useState<Draft[]>([]);
  const [future, setFuture] = useState<Draft[]>([]);
  const save = (d: Draft) => {
    setDraft(d);
    writeDraft(key, d);
    setChecked(false);
  };
  const change = (d: Draft) => {
    if (d.placed !== draft.placed || d.network !== draft.network) {
      setPast((p) => [...p.slice(-49), draft]);
      setFuture([]);
    }
    save(d);
  };
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    setPast(past.slice(0, -1));
    setFuture([{ ...draft }, ...future]);
    save({ ...last, answers: draft.answers });
    setPlacing(undefined);
    setChosen(undefined);
    setSay(t('Undone.'));
  };
  const redo = () => {
    const [first, ...rest] = future;
    if (!first) return;
    setFuture(rest);
    setPast([...past, draft]);
    save({ ...first, answers: draft.answers });
    setSay(t('Done again.'));
  };
  const clear = () => {
    change({ ...draft, placed: [], network: false });
    setPlacing(undefined);
    setChosen(undefined);
    setSay(t('The board is empty. Undo brings it all back.'));
  };
  // Keys: Ctrl+Z takes back, Ctrl+Y or Ctrl+Shift+Z puts back, Delete takes out the chosen service, Escape stops placing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, select')) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) (e.preventDefault(), undo());
      else if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) (e.preventDefault(), redo());
      else if ((e.key === 'Delete' || e.key === 'Backspace') && chosen) (e.preventDefault(), remove(chosen));
      else if (e.key === 'Escape' && (placing || chosen)) (setPlacing(undefined), setChosen(undefined));
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });
  const put = (name: string, spot: Spot, slot: number) => {
    const moving = chosen ? draft.placed.filter((p) => `${p.spot}:${p.slot}` !== chosen) : draft.placed;
    change({ ...draft, placed: [...moving, { name, spot, slot }] });
    setSay(t('{name} placed in {place}.', { name, place: placeName(spot, names) }));
    setPlacing(undefined);
    setChosen(undefined);
  };
  const choose = (sv: Service) => {
    setChosen(undefined);
    if (NETWORKS.has(sv.name)) {
      change({ ...draft, network: !draft.network });
      setSay(
        t(
          draft.network
            ? '{name} taken out. What was inside it is hidden.'
            : '{name} added: its zones now have a public and a private subnet.',
          { name: sv.name },
        ),
      );
      return;
    }
    if (placing?.name === sv.name) return setPlacing(undefined);
    const spots = spotsFor(sv);
    // A service with one sensible place goes straight there. One that runs in a zone needs a choice.
    if (!spots.some(inZone)) {
      const free = freeSlot(draft.placed, spots, draft.network);
      if (free) return put(sv.name, free.spot, free.slot);
      return setSay(t('There is no more room there. Take something out first.'));
    }
    if (!draft.network && spots.every(inZone)) {
      const net = cloud.services.find((x) => NETWORKS.has(x.name))!.name;
      return setSay(t('{name} runs inside a network. Add {net} first.', { name: sv.name, net }));
    }
    setPlacing(sv);
    setSay(t('Choose where {name} goes: the markers on the board show the places it can run.', { name: sv.name }));
  };
  const remove = (id: string) => {
    change({ ...draft, placed: draft.placed.filter((p) => `${p.spot}:${p.slot}` !== id) });
    setChosen(undefined);
  };
  const chosenPlaced = chosen ? draft.placed.find((p) => `${p.spot}:${p.slot}` === chosen) : undefined;
  const check = () => {
    setChecked(true);
    setPlacing(undefined);
    markDesign(key, result.score);
    requestAnimationFrame(() => document.getElementById('design-result')?.focus());
  };
  const asked = s.decisions.filter((d) => !d.board);
  const answered = asked.every((d) => draft.answers[d.id] !== undefined);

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

      <h2 className="step-title">
        <span>1</span> {t('Read the brief')}
      </h2>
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
        <span>2</span> {t('Build it on the board')}
      </h2>
      <div className="builder">
        <Palette
          count={(name) => draft.placed.filter((p) => p.name === name && (draft.network || !inZone(p.spot))).length}
          network={draft.network}
          placing={placing?.name}
          choose={choose}
        />
        <div className="canvas">
          <div className="canvas-head">
            <div>
              <h3>{t('Your design')}</h3>
              <span>{picked.size === 1 ? t('1 service') : t('{n} services', { n: picked.size })}</span>
            </div>
            <div className="board-tools" role="toolbar" aria-label={t('Board')}>
              <button type="button" className="btn" onClick={undo} disabled={!past.length} title={t('Undo (Ctrl+Z)')}>
                <Icon name="undo" size={18} /> {t('Undo')}
              </button>
              <button type="button" className="btn" onClick={redo} disabled={!future.length} title={t('Redo (Ctrl+Y)')}>
                <Icon name="redo" size={18} /> {t('Redo')}
              </button>
              <button type="button" className="btn" onClick={clear} disabled={!draft.placed.length && !draft.network}>
                <Icon name="trash" size={18} /> {t('Clear the board')}
              </button>
            </div>
          </div>
          <Board3D
            placed={draft.placed}
            network={draft.network}
            placing={placing}
            label={t('Your design')}
            onSlot={(spot, slot) => placing && put(placing.name, spot, slot)}
            onNode={(id) => {
              setPlacing(undefined);
              setChosen(chosen === id ? undefined : id);
            }}
          />
          <p className="board-say" role="status">
            {say}
          </p>
          {!say && (
            <p className="hint board-help">
              {t(
                'Choose a service on the board to move it or take it out. Drag the board with the mouse to turn it. Made a mistake? Undo, or press Ctrl+Z.',
              )}
            </p>
          )}
          {placing && (
            <div className="board-bar">
              <ServiceBadge icon={placing.icon} cat={placing.cat} size={30} />
              <span>{t('Placing {name}: choose a marker on the board.', { name: placing.name })}</span>
              <button type="button" className="btn" onClick={() => setPlacing(undefined)}>
                {t('Cancel')}
              </button>
            </div>
          )}
          {chosenPlaced && !placing && (
            <div className="board-bar">
              <ServiceBadge icon={serviceOf(chosenPlaced.name)!.icon} cat={serviceOf(chosenPlaced.name)!.cat} size={30} />
              <span>
                <strong>{chosenPlaced.name}</strong> {placeName(chosenPlaced.spot, names)}
              </span>
              {spotsFor(serviceOf(chosenPlaced.name)!).length > 1 && (
                <button type="button" className="btn" onClick={() => setPlacing(serviceOf(chosenPlaced.name))}>
                  <Icon name="move" size={18} /> {t('Move')}
                </button>
              )}
              <button type="button" className="btn bad-line" onClick={() => remove(chosen!)}>
                <Icon name="trash" size={18} /> {t('Take it out')}
              </button>
            </div>
          )}
          {shown.length > 0 && (
            <details className="placed-list">
              <summary>{t('Everything on the board, as a list')}</summary>
              <ul>
                {shown.map((p) => (
                  <li key={`${p.spot}:${p.slot}`}>
                    <span>
                      <strong>{p.name}</strong> {placeName(p.spot, names)}
                    </span>
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => remove(`${p.spot}:${p.slot}`)}
                      aria-label={t('Take out {name} from {place}', { name: p.name, place: placeName(p.spot, names) })}
                    >
                      <Icon name="cross" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>

      <h2 className="step-title">
        <span>3</span> {t('Make the decisions')}
      </h2>
      <div className="decisions">
        {s.decisions.map((d) => {
          const pickedOption = answers[d.id];
          if (d.board) {
            const o = checked ? d.options[pickedOption] : undefined;
            return (
              <div key={d.id} className={`board-decision ${o ? (o.right ? 'right' : 'wrong') : ''}`}>
                <h3>{w(d.ask)}</h3>
                <p className="hint">
                  <Icon name="cube" size={16} /> {t('Your board answers this one: it depends on where you placed things.')}
                </p>
                {o && (
                  <p>
                    <strong>{t(o.right ? 'Right.' : 'Not this one.')}</strong> {w(o.text)}. {w(o.why)}
                  </p>
                )}
              </div>
            );
          }
          return (
            <fieldset key={d.id}>
              <legend>{w(d.ask)}</legend>
              {d.options.map((o, i) => {
                const state = checked && pickedOption === i ? (o.right ? 'right' : 'wrong') : '';
                return (
                  <label key={i} className={`option ${state}`}>
                    <input
                      type="radio"
                      name={`${s.id}-${d.id}`}
                      checked={draft.answers[d.id] === i}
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

      <h2 className="step-title">
        <span>4</span> {t('Check your design')}
      </h2>
      <div className="check-bar">
        <button type="button" className="btn primary big" onClick={check} disabled={!picked.size}>
          <Icon name="checklist" size={20} /> {t('Check my design')}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => change({ placed: [], network: false, answers: {} })}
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
            <button type="button" className="btn" aria-expanded={showModel} onClick={() => setShowModel(!showModel)}>
              <Icon name={showModel ? 'eye' : 'sitemap'} size={18} /> {t(showModel ? 'Hide the model design' : 'Show the model design')}
            </button>
            {next && (
              <Link className="btn primary" to={`/${cloud.id}/scenarios/${next.id}`}>
                {t('Next scenario')} <Icon name="right" size={18} />
              </Link>
            )}
          </div>
        </section>
      )}

      {checked && showModel && (
        <section className="model" aria-labelledby="model-title">
          <h2 id="model-title">{t('The model design')}</h2>
          <p className="hint">{t('One good answer. Real teams argue about details, but each service here is there for a reason.')}</p>
          <div className="canvas">
            <Board3D placed={model} network={modelNetwork} label={t('The model design')} />
          </div>
          <ul className="model-why">
            {Object.entries(s.answer).map(([name, why]) => {
              const sv = serviceOf(name);
              return (
                <li key={name}>
                  {sv && <ServiceBadge icon={sv.icon} cat={sv.cat} size={34} />}
                  <span>
                    <strong>{name}</strong> {w(why)}
                  </span>
                </li>
              );
            })}
          </ul>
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
