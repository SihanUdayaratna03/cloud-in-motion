import { useRef, useState, type KeyboardEvent } from 'react';
import { cloudList } from '../clouds';
import { twins } from '../clouds/twins';
import type { CloudId } from '../clouds/types';
import { LessonBadge } from '../components/Badge';
import { Footer } from '../components/Footer';
import { cloudsNow, t, twinsNow } from '../i18n';
import { Link } from '../lib/router';
import { useExams } from '../lib/exam';
import { lessonState, levelDone, type Done } from '../lib/learning';
import { useProgress } from '../lib/store';
import { Icon } from '../engine/icons';
import { examId } from './Exam';
import { Journey } from './Journey';

interface Row {
  aws?: string;
  azure?: string;
}

/** Lines both clouds up, so that lessons about the same idea share a row. */
function rowsOf(level: number): Row[] {
  const clouds = cloudsNow();
  const left = clouds.aws.levels[level].slugs;
  const right = [...clouds.azure.levels[level].slugs];
  const rows: Row[] = left.map((aws) => {
    const twin = twins.find((x) => x.aws.lesson === aws)?.azure.lesson;
    if (!twin || !right.includes(twin)) return { aws };
    right.splice(right.indexOf(twin), 1);
    return { aws, azure: twin };
  });
  // A lesson without a partner here goes next to another one on the other side, or gets its own row.
  for (const azure of right) {
    const before = clouds.azure.levels[level].slugs.indexOf(azure);
    rows.splice(Math.min(before, rows.length), 0, { azure });
  }
  return rows;
}

const MARK: Record<Done, string> = { done: 'Finished', started: 'Started', new: 'Not started' };

function Mark({ state }: { state: Done }) {
  return (
    <span className={`mark ${state}`} aria-hidden="true">
      {state === 'done' && <Icon name="check" size={14} />}
    </span>
  );
}

function Stop({ cloud, slug, other }: { cloud: CloudId; slug?: string; other: CloudId }) {
  const { seen } = useProgress();
  const c = cloudsNow()[cloud];
  if (!slug)
    return (
      <span className={`stop ${cloud} absent`} data-line={cloud}>
        <span className="mark absent" aria-hidden="true" />
        <span>{t('Only in {cloud}', { cloud: cloudsNow()[other].name })}</span>
      </span>
    );
  const { lesson, n, all, state } = lessonState(c, slug, seen);
  const short = twins.find((x) => x[cloud].lesson === slug)?.[cloud].name ?? lesson.title;
  return (
    <Link
      className={`stop ${cloud} ${state}`}
      data-line={cloud}
      to={`/${cloud}/learn/${slug}${state === 'started' ? `/${n + 1}` : ''}`}
      title={lesson.blurb}
    >
      <Mark state={state} />
      <span>
        <strong>{short}</strong>
        <small>
          <span className="sr">{t(MARK[state])}, </span>
          {state === 'started' ? t('{n} of {all} steps', { n, all }) : t('{n} steps', { n: all })}
        </small>
      </span>
    </Link>
  );
}

/** The level that somebody is on: the first one with a lesson left in it. */
function levelNow(seen: Record<string, number[]>) {
  const clouds = cloudsNow();
  const i = clouds.aws.levels.findIndex((_, k) =>
    (['aws', 'azure'] as const).some((c) => levelDone(clouds[c], k, seen).n < clouds[c].levels[k].slugs.length),
  );
  return i < 0 ? 0 : i;
}

function Exams({ level }: { level: number }) {
  const { seen } = useProgress();
  const exams = useExams();
  return (
    <div className="route-exams">
      {cloudList.map((meta) => {
        const c = cloudsNow()[meta.id];
        const { n, all } = levelDone(c, level, seen);
        const passed = exams.certificate[examId(c, level)];
        const to = `/${c.id}/exam/${c.levels[level].name.toLowerCase()}`;
        return (
          <Link key={c.id} to={to} className={`route-exam ${passed ? 'passed' : n >= all ? 'open' : 'locked'}`} data-line={c.id}>
            <Icon name={passed ? 'certificate' : n >= all ? 'checklist' : 'lock'} size={22} />
            <span>
              <strong>{t('{cloud} {level} exam', { cloud: c.name, level: t(c.levels[level].name) })}</strong>
              <small>
                {passed
                  ? t('Passed with {n}%. See your certificate', { n: passed.score })
                  : n >= all
                    ? t('Ready. 40 questions, 60 minutes')
                    : t('Opens when the lessons are finished: {n} of {all} done', { n, all })}
              </small>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function LineMap() {
  const { seen } = useProgress();
  const clouds = cloudsNow();
  const [level, setLevel] = useState(() => levelNow(seen));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent, i: number) => {
    const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -9;
    if (to < -1) return;
    e.preventDefault();
    const next = (to + 3) % 3;
    setLevel(next);
    tabs.current[next]?.focus();
  };
  return (
    <section className="route" aria-labelledby="route-title">
      <header className="route-head">
        <h2 id="route-title">{t('Two clouds, one route')}</h2>
        <p>
          {t(
            'Pick a level and go down the list. Each row is one idea: on the left as AWS calls it, on the right as Azure calls it. Learn one cloud, or both side by side.',
          )}
        </p>
      </header>

      <div className="route-tabs" role="tablist" aria-label={t('Levels')}>
        {clouds.aws.levels.map((l, i) => (
          <button
            key={l.name}
            ref={(el) => void (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`route-tab-${i}`}
            aria-selected={level === i}
            aria-controls="route-panel"
            tabIndex={level === i ? 0 : -1}
            onClick={() => setLevel(i)}
            onKeyDown={(e) => move(e, i)}
          >
            <span className="route-step">{i + 1}</span>
            <span>
              <strong>{t(l.name)}</strong>
              <small>
                {cloudList.map((c) => {
                  const d = levelDone(clouds[c.id], i, seen);
                  return (
                    <span key={c.id} data-line={c.id}>
                      {c.name} {d.n}/{d.all}
                    </span>
                  );
                })}
              </small>
            </span>
          </button>
        ))}
      </div>

      <div className="route-panel" id="route-panel" role="tabpanel" aria-labelledby={`route-tab-${level}`}>
        <div className="route-about">
          <p>{t(clouds.aws.levels[level].about)}</p>
          <ul className="route-legend" aria-label={t('What the marks mean')}>
            {(['done', 'started', 'new'] as const).map((s) => (
              <li key={s}>
                <Mark state={s} /> {t(MARK[s])}
              </li>
            ))}
            <li>
              <Icon name="arrows-lr" size={16} /> {t('Same idea in both clouds')}
            </li>
          </ul>
        </div>
        <div className="route-cols" aria-hidden="true">
          <b data-line="aws">AWS</b>
          <span />
          <b data-line="azure">Azure</b>
        </div>
        <ul className="route-rows">
          {rowsOf(level).map((r) => (
            <li key={`${r.aws}${r.azure}`}>
              <Stop cloud="aws" slug={r.aws} other="azure" />
              <span className="route-join" aria-hidden="true">
                {r.aws && r.azure && <Icon name="arrows-lr" size={16} />}
              </span>
              <Stop cloud="azure" slug={r.azure} other="aws" />
            </li>
          ))}
        </ul>
        <Exams level={level} />
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: 'Read what each tool does',
    text: 'Short notes, in plain words. One sentence for the job, one for when to use it.',
    to: '/notes',
  },
  {
    title: 'Watch it work, step by step',
    text: 'Each lesson moves one picture and explains one thing at a time. Start with Beginner.',
    to: '',
  },
  {
    title: 'Check that you understood',
    text: 'Three questions after every lesson, with the reason behind each answer.',
    to: '/practice',
  },
];

/** The order to learn in, for each cloud on its own. */
function Path() {
  return (
    <section className="learn-path" aria-labelledby="path-title">
      <h2 id="path-title">{t('New to the cloud? Learn in this order')}</h2>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="num">{i + 1}</span>
            <div>
              <h3>{t(s.title)}</h3>
              <p>{t(s.text)}</p>
              <p className="both">
                {cloudList.map((c) => (
                  <Link key={c.id} data-cloud={c.id} className="btn" to={`/${c.id}${s.to}`} aria-label={`${c.name}: ${t(s.title)}`}>
                    {c.name}
                  </Link>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Landing() {
  return (
    <main className="landing">
      <Journey />
      <Path />
      <LineMap />
      <section className="more" aria-label={t('More to use')}>
        <Link to="/aws/playground">
          <strong>{t('Build it, then break it')}</strong>
          <span>
            {t('Design a web app, send it 10,000 requests a second and pull the plug on a data centre. Four missions wait for you.')}
          </span>
        </Link>
        <Link to="/compare">
          <strong>{t('Switching sides?')}</strong>
          <span>{t('{n} ideas side by side, each with the one difference that catches people out.', { n: twins.length })}</span>
        </Link>
      </section>
      <Footer />
    </main>
  );
}

export function Compare() {
  return (
    <main className="landing">
      <section className="pairs" aria-labelledby="pairs-title">
        <h1 id="pairs-title">{t('Same ideas, different names')}</h1>
        <p>{t('Know one side and you already know most of the other. The last column is what catches people out.')}</p>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t('AWS and Azure side by side')}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t('The idea')}</th>
                <th scope="col">AWS</th>
                <th scope="col">Azure</th>
                <th scope="col">{t('What is different')}</th>
              </tr>
            </thead>
            <tbody>
              {twinsNow().map((x) => (
                <tr key={x.idea}>
                  <th scope="row">{x.idea}</th>
                  <td>
                    <Link to={`/aws/learn/${x.aws.lesson}`}>
                      <LessonBadge slug={x.aws.lesson} cloud="aws" size={32} />
                      <span>{x.aws.name}</span>
                    </Link>
                  </td>
                  <td>
                    <Link to={`/azure/learn/${x.azure.lesson}`}>
                      <LessonBadge slug={x.azure.lesson} cloud="azure" size={32} />
                      <span>{x.azure.name}</span>
                    </Link>
                  </td>
                  <td>{x.differs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Footer />
    </main>
  );
}
