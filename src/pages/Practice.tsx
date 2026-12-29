import { Fragment, useMemo, useState } from 'react';
import { Text } from '../components/Text';
import { Icon } from '../engine/icons';
import { t } from '../i18n';
import { Link } from '../lib/router';
import { markScore, useProgress } from '../lib/store';
import { useCloud } from '../clouds/context';
import type { Cloud } from '../clouds/types';

/** Which question, and in which order its answers appear. The words come later, in the current language. */
interface Pick {
  slug: string;
  n: number;
  order: number[];
}

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const draw = (cloud: Cloud, slug?: string): Pick[] => {
  const all = cloud.lessons
    .filter((l) => !slug || l.slug === slug)
    .flatMap((l) => l.quiz.map((q, n) => ({ slug: l.slug, n, order: shuffle(q.options.map((_, i) => i)) })));
  return slug ? all : shuffle(all).slice(0, 10);
};

const fill = (cloud: Cloud, { slug, n, order }: Pick) => {
  const l = cloud.lessons.find((x) => x.slug === slug)!;
  const q = l.quiz[n];
  return { ...q, slug, from: l.title, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
};

export function Practice({ slug }: { slug?: string }) {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const { best } = useProgress();
  const bestOf = (s: string) => best[`${cloud.id}/${s}`];
  const [round, setRound] = useState(0);
  const picks = useMemo(() => draw(cloud, slug), [cloud.id, slug, round]);
  const items = picks.map((p) => fill(cloud, p));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<(number | undefined)[]>([]);
  const lesson = cloud.lessons.find((l) => l.slug === slug);
  const score = items.filter((q, i) => picked[i] === q.answer).length;
  const done = at >= items.length;
  const q = items[at];
  const choice = picked[at];

  const choose = (i: number) => {
    if (choice !== undefined) return;
    const next = [...picked];
    next[at] = i;
    setPicked(next);
    if (slug && at === items.length - 1) markScore(`${cloud.id}/${slug}`, items.filter((x, k) => next[k] === x.answer).length);
  };
  const again = () => {
    setRound(round + 1);
    setAt(0);
    setPicked([]);
  };
  const nextLesson = lesson && cloud.lessons[cloud.lessons.indexOf(lesson) + 1];

  return (
    <main className="page practice">
      <nav className="side" aria-label={t('Topics')}>
        <Link to={`${base}/practice`} aria-current={!slug ? 'page' : undefined}>
          <span>{t('Mixed, 10 questions')}</span>
        </Link>
        {cloud.levels.map((level) => (
          <Fragment key={level.name}>
            <h2>{t(level.name)}</h2>
            {cloud.lessons
              .filter((l) => level.slugs.includes(l.slug))
              .map((l) => (
                <Link key={l.slug} to={`${base}/practice/${l.slug}`} aria-current={l.slug === slug ? 'page' : undefined}>
                  <span>{l.title}</span>
                  <small>{bestOf(l.slug) !== undefined ? `${bestOf(l.slug)}/${l.quiz.length}` : ''}</small>
                </Link>
              ))}
            <Link className="to-exam" to={`${base}/exam/${level.name.toLowerCase()}`}>
              <span>{t('{level} exam and certificate', { level: t(level.name) })}</span>
            </Link>
          </Fragment>
        ))}
      </nav>

      <section className="quiz" aria-live="polite">
        <h1>{lesson ? lesson.title : t('Mixed practice')}</h1>
        {done ? (
          <div className="result">
            <p className="big-score">{t('{n} of {all} right', { n: score, all: items.length })}</p>
            {items.some((x, i) => picked[i] !== x.answer) ? (
              <>
                <h2>{t('Worth another look')}</h2>
                <ul>
                  {items
                    .filter((x, i) => picked[i] !== x.answer)
                    .map((x) => (
                      <li key={x.q}>
                        <strong>
                          <Text>{x.q}</Text>
                        </strong>
                        <Text>{x.options[x.answer]}</Text>
                        {!slug && (
                          <Link to={`${base}/learn/${x.slug}`}>
                            {t('Open the lesson')}: {x.from}
                          </Link>
                        )}
                      </li>
                    ))}
                </ul>
              </>
            ) : (
              <p>{t('You have this one.')}</p>
            )}
            <div className="row">
              <button type="button" className="btn" onClick={again}>
                <Icon name="retry" size={18} /> {t(slug ? 'Try again' : 'Ten more')}
              </button>
              {lesson && (
                <Link className="btn" to={`${base}/learn/${lesson.slug}`}>
                  {t('Back to the lesson')}
                </Link>
              )}
              {nextLesson && (
                <Link className="btn primary" to={`${base}/learn/${nextLesson.slug}`}>
                  {t('Next: {lesson}', { lesson: nextLesson.title })}
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="count">
              {t('Question {n} of {all}', { n: at + 1, all: items.length })}
              {!slug && ` (${q.from})`}
            </p>
            <h2>
              <Text>{q.q}</Text>
            </h2>
            <div className="options">
              {q.options.map((o, i) => {
                const state = choice === undefined ? '' : i === q.answer ? 'right' : i === choice ? 'wrong' : 'rest';
                return (
                  <button key={o} type="button" className={state} aria-disabled={choice !== undefined} onClick={() => choose(i)}>
                    <span>
                      <Text>{o}</Text>
                    </span>
                    {state === 'right' && <Icon name="check" size={20} />}
                    {state === 'wrong' && <Icon name="cross" size={20} />}
                  </button>
                );
              })}
            </div>
            {choice !== undefined && (
              <div className="why">
                <p>
                  <strong>{t(choice === q.answer ? 'Correct.' : 'Not quite.')}</strong> <Text>{q.why}</Text>
                </p>
                <button type="button" className="btn primary" autoFocus onClick={() => setAt(at + 1)}>
                  {t(at === items.length - 1 ? 'See your score' : 'Next question')}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
