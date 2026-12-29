import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useCloud } from '../clouds/context';
import { Footer } from '../components/Footer';
import { Text } from '../components/Text';
import { Icon } from '../engine/icons';
import { loadExam, NEEDED, RULES, type ExamQuestion } from '../exams';
import { t, useLang, type Lang } from '../i18n';
import { download, draw as drawCertificate, longDate, PAGE, titleOf, type Printed } from '../lib/certificate';
import {
  answer,
  draw,
  endsAt,
  finish,
  flag,
  rename,
  rightAnswer,
  start,
  useExams,
  type Pick,
  type Result,
  type Sitting,
} from '../lib/exam';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';
import type { Cloud } from '../clouds/types';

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
  /** Text and number of each answer, in the order of this sitting. */
  options: { text: string; n: number }[];
  why: string;
}
function show(cloud: Cloud, own: ExamQuestion[], lang: Lang, p: Pick): Shown {
  if (p.own) {
    const x = own[p.n];
    return { q: x.q[lang], code: x.code, options: p.order.map((n) => ({ text: x.options[n][lang], n })), why: x.why[lang] };
  }
  const x = cloud.lessons.find((l) => l.slug === p.slug)!.quiz[p.n];
  return { q: x.q, options: p.order.map((n) => ({ text: x.options[n], n })), why: x.why };
}

function Intro({ level, own }: { level: number; own: ExamQuestion[] }) {
  const cloud = useCloud();
  const { seen } = useProgress();
  const { name } = cloud.levels[level];
  const open = openLessons(cloud, level, seen);
  const [who, setWho] = useState('');
  const [date, setDate] = useState(today);

  const begin = (e: FormEvent) => {
    e.preventDefault();
    if (!who.trim() || !date) return;
    start(examId(cloud, level), { name: who.trim().replace(/\s+/g, ' '), date }, draw(cloud, cloud.levels[level].slugs, own));
    scrollTo(0, 0);
  };

  return (
    <>
      <h1>{t('{cloud} exam: {level}', { cloud: cloud.name, level: t(name) })}</h1>
      <p className="lead">
        {t(
          'Most questions show you something real, such as an error, a policy or a bill, and ask what you would do. Pass, and you get a certificate.',
        )}
      </p>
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
              maxLength={60}
              autoComplete="name"
              spellCheck={false}
              aria-describedby="name-note"
            />
            <small id="name-note">{t('It is printed on the certificate exactly as you type it here.')}</small>
          </label>
          <label>
            <strong>{t('Date of the exam')}</strong>
            <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <ul className="exam-rules">
            <li>{t('The clock starts when you press the button, and it keeps running if you close the page.')}</li>
            <li>{t('Your answers are saved in this browser as you go. You can change them until you hand in.')}</li>
            <li>{t('When the time is over, the exam is handed in by itself.')}</li>
          </ul>
          <button className="btn primary big" type="submit">
            {t('Start the exam')}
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

function Running({ level, own, sitting }: { level: number; own: ExamQuestion[]; sitting: Sitting }) {
  const cloud = useCloud();
  const lang = useLang();
  const id = examId(cloud, level);
  const { picks, answers, flags } = sitting;
  const [at, setAt] = useState(() => Math.max(0, answers.indexOf(null)));
  const [asking, setAsking] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const q = show(cloud, own, lang, picks[at]);
  const empty = answers.filter((a) => a === null).length;

  const hand = () => {
    finish(id, cloud, level);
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
        <Clock ends={endsAt(sitting)} onEnd={hand} />
        <button type="button" className="btn" onClick={() => setAsking(true)}>
          {t('Hand in')}
        </button>
        <progress max={picks.length} value={picks.length - empty} aria-label={t('Questions answered')} />
      </div>

      <div className="exam-room">
        {asking ? (
          <section className="exam-ask" role="alertdialog" aria-labelledby="ask-title">
            <h1 id="ask-title">{t('Hand in the exam?')}</h1>
            <p>
              {empty
                ? t('{n} questions have no answer yet. They count as wrong.', { n: empty })
                : t('Every question has an answer. You cannot change them afterwards.')}
            </p>
            {flags.some(Boolean) && <p>{t('Marked to look at again: {n}', { n: flags.filter(Boolean).length })}</p>}
            <div className="row">
              <button type="button" className="btn primary" onClick={hand}>
                {t('Hand in now')}
              </button>
              <button type="button" className="btn" autoFocus onClick={() => setAsking(false)}>
                {t('Go back to the questions')}
              </button>
            </div>
          </section>
        ) : (
          <section className="exam-question" key={at}>
            <p className="count">
              {t('Question {n} of {all}', { n: at + 1, all: picks.length })}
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
                {q.options.map((o) => (
                  <label key={o.n}>
                    <input type="radio" name={`q${at}`} checked={answers[at] === o.n} onChange={() => answer(id, at, o.n)} />
                    <span>
                      <Text>{o.text}</Text>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="exam-moves">
              <button type="button" className="btn" disabled={!at} onClick={() => move(at - 1)}>
                {t('Back')}
              </button>
              {at < picks.length - 1 ? (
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
          <h2>{t('{n} of {all} answered', { n: picks.length - empty, all: picks.length })}</h2>
          <ol>
            {picks.map((_, i) => (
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

function CertificateView({ level }: { level: number }) {
  const cloud = useCloud();
  const id = examId(cloud, level);
  const saved = useExams().certificate[id]!;
  const c: Printed = { ...saved, cloud: cloud.id, level };
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'' | 'busy' | 'failed'>('');
  const [name, setName] = useState<string>();

  useEffect(() => {
    drawCertificate(canvas.current!, c, 2246);
  }, [cloud.id, level, saved]);

  const get = async (as: 'pdf' | 'png') => {
    setState('busy');
    try {
      await download(c, as);
      setState('');
    } catch {
      setState('failed');
    }
  };

  return (
    <section className="certificate" aria-labelledby="certificate-title">
      <h2 id="certificate-title">{t('Your certificate')}</h2>
      <canvas
        ref={canvas}
        width={PAGE.w}
        height={PAGE.h}
        role="img"
        aria-label={`Certificate of Achievement. ${c.name}. ${titleOf(c)}. ${c.score}%. ${longDate(c.date)}. ${c.number}`}
      />
      <div className="row">
        <button type="button" className="btn primary big" disabled={state === 'busy'} onClick={() => get('pdf')}>
          <Icon name="down" size={20} /> {t('Download PDF')}
        </button>
        <button type="button" className="btn big" disabled={state === 'busy'} onClick={() => get('png')}>
          {t('Download as a picture')}
        </button>
        {name === undefined && (
          <button type="button" className="btn big" onClick={() => setName(c.name)}>
            {t('Correct the name')}
          </button>
        )}
      </div>
      {state === 'failed' && <p role="alert">{t('The file could not be made. Try the other format, or another browser.')}</p>}
      {name !== undefined && (
        <form
          className="rename"
          onSubmit={(e) => {
            e.preventDefault();
            rename(id, name);
            setName(undefined);
          }}
        >
          <label>
            <strong>{t('Your full name')}</strong>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoFocus spellCheck={false} />
          </label>
          <button type="submit" className="btn primary">
            {t('Save the name')}
          </button>
        </form>
      )}
      <p className="hint">{t('The certificate is kept in this browser only, so download it now.')}</p>
    </section>
  );
}

function Outcome({ level, own, result, again }: { level: number; own: ExamQuestion[]; result?: Result; again: () => void }) {
  const cloud = useCloud();
  const lang = useLang();
  const has = !!useExams().certificate[examId(cloud, level)];
  const next = cloud.levels[level + 1];
  const wrong = result
    ? result.picks.flatMap((p, i) => (result.answers[i] === rightAnswer(cloud, p) ? [] : [{ p, given: result.answers[i] }]))
    : [];
  const percent = result && Math.round((result.right / result.picks.length) * 100);
  const lesson = (slug: string) => cloud.lessons.find((l) => l.slug === slug)!;
  const weak = [...new Set(wrong.map((x) => x.p.slug))]
    .map((slug) => ({ slug, n: wrong.filter((x) => x.p.slug === slug).length }))
    .sort((a, b) => b.n - a.n);

  return (
    <>
      <h1>
        {!result || result.passed
          ? t('You passed the {cloud} exam: {level}', { cloud: cloud.name, level: t(cloud.levels[level].name) })
          : t('Not this time')}
      </h1>
      {result && (
        <p className="lead">
          <strong className="percent">{percent}%</strong> {t('{n} of {all} right', { n: result.right, all: result.picks.length })}.{' '}
          {!result.passed && t('You need {n}. The lessons below will get you there.', { n: NEEDED })}
        </p>
      )}

      {has && <CertificateView level={level} />}

      {result && !result.passed && (
        <section className="relearn">
          <h2>{t('Lessons to look at again')}</h2>
          <ul>
            {weak.map(({ slug, n }) => (
              <li key={slug}>
                <Link to={`/${cloud.id}/learn/${slug}`}>{lesson(slug).title}</Link>
                <span>{t('{n} wrong', { n })}</span>
              </li>
            ))}
          </ul>
          <p className="hint">{t('The right answers are shown after you pass, so that the next try is a real one.')}</p>
        </section>
      )}

      {result?.passed && !!wrong.length && (
        <section className="review">
          <h2>{t('What you got wrong')}</h2>
          <ol>
            {wrong.map(({ p, given }) => {
              const x = show(cloud, own, lang, p);
              const right = rightAnswer(cloud, p);
              return (
                <li key={`${p.own}${p.slug}${p.n}`}>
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
                    <span>{given === null ? t('No answer') : <Text>{x.options.find((o) => o.n === given)!.text}</Text>}</span>
                  </p>
                  <p className="good">
                    <Icon name="check" size={18} />
                    <span>
                      <Text>{x.options.find((o) => o.n === right)!.text}</Text>
                    </span>
                  </p>
                  <p>
                    <Text>{x.why}</Text> <Link to={`/${cloud.id}/learn/${p.slug}`}>{lesson(p.slug).title}</Link>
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
  const [own, setOwn] = useState<ExamQuestion[]>();
  const [failed, setFailed] = useState(false);
  const [again, setAgain] = useState(false);
  const sitting = exams.sitting[id];
  const result = exams.result[id];

  useEffect(() => {
    loadExam(cloud.id, cloud.levels[level].name.toLowerCase()).then(setOwn, () => setFailed(true));
  }, [cloud.id, level]);
  // A new sitting ends the wish for one.
  useEffect(() => {
    if (sitting) setAgain(false);
  }, [sitting]);

  return (
    <main className="page exam">
      {failed ? (
        <p role="alert">{t('The questions could not be loaded. Check your connection and open the page again.')}</p>
      ) : !own ? (
        <p className="hint">{t('Loading the questions')}</p>
      ) : sitting ? (
        <Running key={sitting.started} level={level} own={own} sitting={sitting} />
      ) : (result || exams.certificate[id]) && !again ? (
        <Outcome
          level={level}
          own={own}
          result={result}
          again={() => {
            setAgain(true);
            scrollTo(0, 0);
          }}
        />
      ) : (
        <Intro level={level} own={own} />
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
