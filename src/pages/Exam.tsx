import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useCloud } from '../clouds/context';
import { Footer } from '../components/Footer';
import { Text } from '../components/Text';
import { Trouble } from '../components/Trouble';
import { Icon } from '../engine/icons';
import { NAME_MAX, NEEDED, RULES, type Item } from '../../shared/exam';
import { t, useLang, type Lang } from '../i18n';
import { accountNow } from '../lib/account';
import { codeOf } from '../lib/api';
import { answer, correctName, finish, flag, removeCertificate, start, useExams, type Marked, type Sitting } from '../lib/exam';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';
import type { Cloud } from '../clouds/types';
import { Certificate, Share } from '../components/Certificate';

export const examId = (cloud: Cloud, level: number) => `${cloud.id}/${cloud.levels[level].name.toLowerCase()}`;
/** The lessons of a level that still have steps nobody has looked at. */
export const openLessons = (cloud: Cloud, level: number, seen: Record<string, number[]>) =>
  cloud.lessons.filter((l) => cloud.levels[level].slugs.includes(l.slug) && (seen[`${cloud.id}/${l.slug}`]?.length ?? 0) < l.steps.length);

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

interface Shown {
  q: string;
  code?: string;
  options: string[];
  why?: string;
}
function show(cloud: Cloud, lang: Lang, x: Item): Shown {
  if (x.own) return { q: x.q[lang], code: x.code, options: x.options.map((o) => o[lang]) };
  const l = cloud.lessons.find((l) => l.slug === x.slug)!.quiz[x.n];
  return { q: l.q, options: x.order.map((n) => l.options[n]), why: l.why };
}

function Intro({ level, lost }: { level: number; lost: boolean }) {
  const cloud = useCloud();
  const { seen } = useProgress();
  const { name } = cloud.levels[level];
  const open = openLessons(cloud, level, seen);
  const [who, setWho] = useState(() => accountNow()?.profile.name ?? '');
  const [date, setDate] = useState(today);

  const [state, setState] = useState<'' | 'busy' | { failed: string }>('');

  const begin = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'busy') return;
    setState('busy');
    try {
      await start(examId(cloud, level), who, date);
      scrollTo(0, 0);
    } catch (e) {
      setState({ failed: codeOf(e) });
    }
  };

  return (
    <>
      <h1>{t('{cloud} exam: {level}', { cloud: cloud.name, level: t(name) })}</h1>
      <p className="lead">
        {t(
          'Most questions show you something real, such as an error, a policy or a bill, and ask what you would do. Pass, and you get a certificate.',
        )}
      </p>
      {lost && (
        <p role="alert" className="trouble">
          {t('The server no longer has that exam, so it could not be marked. You can start a new one.')}
        </p>
      )}
      <dl className="exam-facts">
        <div>
          <dt>{t('Questions')}</dt>
          <dd>{RULES.questions}</dd>
        </div>
        <div>
          <dt>{t('Time')}</dt>
          <dd>{t('{n} minutes', { n: RULES.minutes })}</dd>
        </div>
        <div>
          <dt>{t('To pass')}</dt>
          <dd>
            {RULES.pass}% <small>{t('{n} of {all} right', { n: NEEDED, all: RULES.questions })}</small>
          </dd>
        </div>
      </dl>

      {open.length ? (
        <section className="exam-locked">
          <h2>
            <Icon name="lock" size={22} /> {t('Finish the lessons of this level first')}
          </h2>
          <p>{t('The exam opens when you have seen every step. Still to do:')}</p>
          <ul>
            {open.map((l) => {
              const at = seen[`${cloud.id}/${l.slug}`]?.length ?? 0;
              return (
                <li key={l.slug}>
                  <Link to={`/${cloud.id}/learn/${l.slug}/${Math.min(at + 1, l.steps.length)}`}>{l.title}</Link>
                  <span>{t('{n} of {all} steps seen', { n: at, all: l.steps.length })}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <form className="exam-form" onSubmit={begin}>
          <h2>{t('Before you start')}</h2>
          <label>
            <strong>{t('Your full name')}</strong>
            <input
              value={who}
              onChange={(e) => setWho(e.target.value)}
              required
              maxLength={NAME_MAX}
              autoComplete="name"
              spellCheck={false}
              aria-describedby="name-note"
            />
            <small id="name-note">{t('It is printed on the certificate exactly as you type it here.')}</small>
          </label>
          <label>
            <strong>{t('Date of the exam')}</strong>
            <input type="date" value={date} min={today()} max={today()} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <ul className="exam-rules">
            <li>{t('The clock starts when you press the button, and it keeps running if you close the page.')}</li>
            <li>{t('Your answers are saved as you go. You can change them until you hand in.')}</li>
            <li>{t('When the time is over, the exam is handed in by itself.')}</li>
            <li>{t('If you pass, anybody with the number of your certificate can see your name, your score and the date.')}</li>
          </ul>
          {typeof state === 'object' && <Trouble code={state.failed} />}
          <button className="btn primary big" type="submit" disabled={state === 'busy'}>
            {t(state === 'busy' ? 'Getting your questions' : 'Start the exam')}
          </button>
        </form>
      )}
    </>
  );
}

function Clock({ ends, onEnd }: { ends: number; onEnd: () => void }) {
  const [now, setNow] = useState(Date.now);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Math.ceil((ends - now) / 1000));
  useEffect(() => {
    if (!left) end.current();
  }, [left]);
  const minutes = Math.floor(left / 60);
  return (
    <>
      <span className={`clock ${left <= 300 ? 'soon' : ''}`} role="timer" aria-label={t('Time left')}>
        <Icon name="clock" size={20} />
        {String(minutes).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
      </span>
      <span className="sr" aria-live="polite">
        {[600, 300, 60].some((s) => left <= s && left > s - 3) && t('{n} minutes left', { n: Math.ceil(left / 60) })}
      </span>
    </>
  );
}

function Running({ level, sitting, onLost }: { level: number; sitting: Sitting; onLost: () => void }) {
  const cloud = useCloud();
  const lang = useLang();
  const id = examId(cloud, level);
  const { items, answers, flags } = sitting;
  const [at, setAt] = useState(() => Math.max(0, answers.indexOf(null)));
  const [asking, setAsking] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const q = show(cloud, lang, items[at]);
  const empty = answers.filter((a) => a === null).length;

  const [handing, setHanding] = useState<'' | 'busy' | { failed: string }>('');
  const over = Date.now() >= sitting.ends;

  const hand = async () => {
    if (handing === 'busy') return;
    setAsking(true);
    setHanding('busy');
    const failed = await finish(id);
    if (failed === 'unknown') onLost();
    else if (failed) setHanding({ failed });
    scrollTo(0, 0);
  };
  const move = (n: number) => {
    setAsking(false);
    setAt(n);
    if (top.current && top.current.getBoundingClientRect().top < 0) scrollTo(0, 0);
  };

  return (
    <div ref={top}>
      <div className="exam-bar">
        <strong>{t('{cloud} exam: {level}', { cloud: cloud.name, level: t(cloud.levels[level].name) })}</strong>
        <Clock ends={sitting.ends} onEnd={hand} />
        <button type="button" className="btn" disabled={asking} onClick={() => setAsking(true)}>
          {t('Hand in')}
        </button>
        <progress max={items.length} value={items.length - empty} aria-label={t('Questions answered')} />
      </div>

      <div className="exam-room">
        {asking ? (
          <section className="exam-ask" role="alertdialog" aria-labelledby="ask-title" aria-busy={handing === 'busy'}>
            <h1 id="ask-title">{t(over ? 'The time is over' : 'Hand in the exam?')}</h1>
            {!over && (
              <p>
                {empty
                  ? t('{n} questions have no answer yet. They count as wrong.', { n: empty })
                  : t('Every question has an answer. You cannot change them afterwards.')}
              </p>
            )}
            {!over && flags.some(Boolean) && <p>{t('Marked to look at again: {n}', { n: flags.filter(Boolean).length })}</p>}
            {typeof handing === 'object' && (
              <>
                <Trouble code={handing.failed} />
                <p>{t('Your answers are safe in this browser.')}</p>
              </>
            )}
            <div className="row">
              <button type="button" className="btn primary" disabled={handing === 'busy'} onClick={hand}>
                {t(handing === 'busy' ? 'Marking your answers' : 'Hand in now')}
              </button>
              {!over && handing !== 'busy' && (
                <button type="button" className="btn" autoFocus onClick={() => setAsking(false)}>
                  {t('Go back to the questions')}
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="exam-question" key={at}>
            <p className="count">
              {t('Question {n} of {all}', { n: at + 1, all: items.length })}
              <button type="button" className="later" aria-pressed={flags[at]} onClick={() => flag(id, at)}>
                <Icon name="flag" size={18} /> {t(flags[at] ? 'Marked for later' : 'Mark for later')}
              </button>
            </p>
            <fieldset>
              <legend>
                <Text>{q.q}</Text>
              </legend>
              {q.code && (
                <pre tabIndex={0}>
                  <code>{q.code}</code>
                </pre>
              )}
              <div className="choices">
                {q.options.map((o, n) => (
                  <label key={n}>
                    <input type="radio" name={`q${at}`} checked={answers[at] === n} onChange={() => answer(id, at, n)} />
                    <span>
                      <Text>{o}</Text>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="exam-moves">
              <button type="button" className="btn" disabled={!at} onClick={() => move(at - 1)}>
                {t('Back')}
              </button>
              {at < items.length - 1 ? (
                <button type="button" className="btn primary" onClick={() => move(at + 1)}>
                  {t('Next question')}
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={() => setAsking(true)}>
                  {t('Hand in')}
                </button>
              )}
            </div>
          </section>
        )}

        <nav className="exam-map" aria-label={t('All questions')}>
          <h2>{t('{n} of {all} answered', { n: items.length - empty, all: items.length })}</h2>
          <ol>
            {items.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={`${answers[i] === null ? '' : 'full'} ${flags[i] ? 'flag' : ''}`}
                  aria-current={i === at && !asking ? 'step' : undefined}
                  aria-label={
                    t('Question {n}', { n: i + 1 }) +
                    (answers[i] === null ? '' : `, ${t('answered')}`) +
                    (flags[i] ? `, ${t('marked')}` : '')
                  }
                  onClick={() => move(i)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}

/** The certificate that this browser earned, with everything its owner can do with it. */
function MyCertificate({ level }: { level: number }) {
  const cloud = useCloud();
  const id = examId(cloud, level);
  const c = useExams().certificate[id]!;
  const [form, setForm] = useState<'' | 'name' | 'remove'>('');
  const [name, setName] = useState(c.name);
  const [state, setState] = useState<'' | 'busy' | { failed: string }>('');

  const change = async (work: () => Promise<void>) => {
    setState('busy');
    try {
      await work();
      setState('');
      setForm('');
    } catch (e) {
      setState({ failed: codeOf(e) });
    }
  };

  return (
    <section className="certificate" aria-labelledby="certificate-title">
      <h2 id="certificate-title">{t('Your certificate')}</h2>
      <Certificate c={c} />
      <h3>{t('Show it to others')}</h3>
      <p>{t('Anybody can open this address and see that the certificate is real.')}</p>
      <Share c={c} />
      <p className="hint certificate-care">
        {!c.corrected && (
          <button type="button" className="as-link" onClick={() => setForm(form === 'name' ? '' : 'name')}>
            {t('Correct the name')}
          </button>
        )}
        <button type="button" className="as-link" onClick={() => setForm(form === 'remove' ? '' : 'remove')}>
          {t('Remove the certificate')}
        </button>
      </p>
      {form === 'name' && (
        <form
          className="rename"
          onSubmit={(e) => {
            e.preventDefault();
            void change(() => correctName(id, name));
          }}
        >
          <label>
            <strong>{t('Your full name')}</strong>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={NAME_MAX} autoFocus spellCheck={false} />
            <small>{t('You can correct it once, so check the spelling.')}</small>
          </label>
          <button type="submit" className="btn primary" disabled={state === 'busy'}>
            {t('Save the name')}
          </button>
        </form>
      )}
      {form === 'remove' && (
        <div className="rename">
          <p>{t('The certificate and your name are deleted from the site, and its address stops working. This cannot be undone.')}</p>
          <button type="button" className="btn" disabled={state === 'busy'} onClick={() => change(() => removeCertificate(id))}>
            {t('Remove it for good')}
          </button>
        </div>
      )}
      {typeof state === 'object' && <Trouble code={state.failed} />}
    </section>
  );
}

function Outcome({ level, result, again }: { level: number; result?: Marked; again: () => void }) {
  const cloud = useCloud();
  const lang = useLang();
  const has = !!useExams().certificate[examId(cloud, level)];
  const next = cloud.levels[level + 1];
  const percent = result && Math.round((result.right / result.total) * 100);
  const lesson = (slug: string) => cloud.lessons.find((l) => l.slug === slug)!;

  return (
    <>
      <h1>
        {!result || result.passed
          ? t('You passed the {cloud} exam: {level}', { cloud: cloud.name, level: t(cloud.levels[level].name) })
          : t('Not this time')}
      </h1>
      {result && (
        <p className="lead">
          <strong className="percent">{percent}%</strong> {t('{n} of {all} right', { n: result.right, all: result.total })}.{' '}
          {!result.passed && t('You need {n}. The lessons below will get you there.', { n: NEEDED })}
        </p>
      )}

      {has && <MyCertificate key={examId(cloud, level)} level={level} />}

      {result && !result.passed && (
        <section className="relearn">
          <h2>{t('Lessons to look at again')}</h2>
          <ul>
            {result.weak.map(({ slug, n }) => (
              <li key={slug}>
                <Link to={`/${cloud.id}/learn/${slug}`}>{lesson(slug).title}</Link>
                <span>{t('{n} wrong', { n })}</span>
              </li>
            ))}
          </ul>
          <p className="hint">{t('The right answers are shown after you pass, so that the next try is a real one.')}</p>
        </section>
      )}

      {!!result?.wrong.length && (
        <section className="review">
          <h2>{t('What you got wrong')}</h2>
          <ol>
            {result.wrong.map(({ at, given, right, why }) => {
              const { slug } = result.items[at];
              const x = show(cloud, lang, result.items[at]);
              return (
                <li key={at}>
                  <h3>
                    <Text>{x.q}</Text>
                  </h3>
                  {x.code && (
                    <pre tabIndex={0}>
                      <code>{x.code}</code>
                    </pre>
                  )}
                  <p className="yours">
                    <Icon name="cross" size={18} />
                    <span>{given === null ? t('No answer') : <Text>{x.options[given]}</Text>}</span>
                  </p>
                  <p className="good">
                    <Icon name="check" size={18} />
                    <span>
                      <Text>{x.options[right]}</Text>
                    </span>
                  </p>
                  <p>
                    <Text>{why?.[lang] ?? x.why ?? ''}</Text> <Link to={`/${cloud.id}/learn/${slug}`}>{lesson(slug).title}</Link>
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="row">
        <button type="button" className={`btn ${has ? '' : 'primary'}`} onClick={again}>
          <Icon name="retry" size={18} /> {t('Take the exam again')}
        </button>
        {has && next && (
          <Link className="btn primary" to={`/${cloud.id}/learn/${next.slugs[0]}`}>
            {t('Go on to the next level: {level}', { level: t(next.name) })}
          </Link>
        )}
        <Link className="btn" to={`/${cloud.id}`}>
          {t('All lessons')}
        </Link>
      </div>
    </>
  );
}

export function Exam({ level }: { level: number }) {
  const cloud = useCloud();
  const id = examId(cloud, level);
  const exams = useExams();
  const [again, setAgain] = useState(false);
  const [lost, setLost] = useState(false);
  const sitting = exams.sitting[id];
  const result = exams.result[id];

  // A new sitting ends the wish for one.
  useEffect(() => {
    if (!sitting) return;
    setAgain(false);
    setLost(false);
  }, [sitting?.id]);

  return (
    <main className="page exam">
      {sitting ? (
        <Running key={sitting.id} level={level} sitting={sitting} onLost={() => setLost(true)} />
      ) : (result || exams.certificate[id]) && !again ? (
        <Outcome
          level={level}
          result={result}
          again={() => {
            setAgain(true);
            scrollTo(0, 0);
          }}
        />
      ) : (
        <Intro level={level} lost={lost} />
      )}
      {!sitting && <Footer />}
    </main>
  );
}

/** The exam at the end of a level, on the page with all lessons. */
export function ExamCard({ level }: { level: number }) {
  const cloud = useCloud();
  const { seen } = useProgress();
  const exams = useExams();
  const id = examId(cloud, level);
  const left = openLessons(cloud, level, seen).length;
  const certificate = exams.certificate[id];
  const { name } = cloud.levels[level];
  return (
    <Link className={`exam-card ${certificate ? 'passed' : left ? 'shut' : 'ready'}`} to={`/${cloud.id}/exam/${name.toLowerCase()}`}>
      <Icon name={certificate ? 'certificate' : left ? 'lock' : 'checklist'} size={34} />
      <span className="what">
        <strong>{t('{level} exam and certificate', { level: t(name) })}</strong>
        <span>
          {t('{n} questions, mostly practical, {minutes} minutes, {pass}% to pass', {
            n: RULES.questions,
            minutes: RULES.minutes,
            pass: RULES.pass,
          })}
        </span>
      </span>
      <span className="go">
        {certificate
          ? t('Passed with {n}%. Open the certificate', { n: certificate.score })
          : exams.sitting[id]
            ? t('Go on with the exam')
            : left
              ? t('Opens after {n} more lessons', { n: left })
              : t('Take the exam')}
        <Icon name="right" size={18} />
      </span>
    </Link>
  );
}
