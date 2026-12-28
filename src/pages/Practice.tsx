import { Fragment, useMemo, useState } from 'react';
import { Text } from '../components/Text';
import { Icon } from '../engine/icons';
import type { Question } from '../engine/types';
import { Link } from '../lib/router';
import { markScore, useProgress } from '../lib/store';
import { useCloud } from '../clouds/context';
import type { Cloud } from '../clouds/types';

type Item = Question & { slug: string; from: string };

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const build = (cloud: Cloud, slug?: string): Item[] => {
  const all = cloud.lessons
    .filter((l) => !slug || l.slug === slug)
    .flatMap((l) => l.quiz.map((q) => ({ ...q, slug: l.slug, from: l.title })));
  const chosen = slug ? all : shuffle(all).slice(0, 10);
  return chosen.map((q) => {
    const right = q.options[q.answer];
    const options = shuffle(q.options);
    return { ...q, options, answer: options.indexOf(right) };
  });
};

export function Practice({ slug }: { slug?: string }) {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const { best } = useProgress();
  const bestOf = (s: string) => best[`${cloud.id}/${s}`];
  const [round, setRound] = useState(0);
  const items = useMemo(() => build(cloud, slug), [cloud, slug, round]);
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
      <nav className="side" aria-label="Topics">
        <Link to={`${base}/practice`} aria-current={!slug ? 'page' : undefined}>
          <span>Mixed, 10 questions</span>
        </Link>
        {cloud.levels.map((level) => (
          <Fragment key={level.name}>
            <h2>{level.name}</h2>
            {cloud.lessons
              .filter((l) => level.slugs.includes(l.slug))
              .map((l) => (
                <Link key={l.slug} to={`${base}/practice/${l.slug}`} aria-current={l.slug === slug ? 'page' : undefined}>
                  <span>{l.title}</span>
                  <small>{bestOf(l.slug) !== undefined ? `${bestOf(l.slug)}/${l.quiz.length}` : ''}</small>
                </Link>
              ))}
          </Fragment>
        ))}
      </nav>

      <section className="quiz" aria-live="polite">
        <h1>{lesson ? lesson.title : 'Mixed practice'}</h1>
        {done ? (
          <div className="result">
            <p className="big-score">
              {score} of {items.length} right
            </p>
            {items.some((x, i) => picked[i] !== x.answer) ? (
              <>
                <h2>Worth another look</h2>
                <ul>
                  {items
                    .filter((x, i) => picked[i] !== x.answer)
                    .map((x) => (
                      <li key={x.q}>
                        <strong>
                          <Text>{x.q}</Text>
                        </strong>
                        <Text>{x.options[x.answer]}</Text>
                        {!slug && <Link to={`${base}/learn/${x.slug}`}>Open the lesson: {x.from}</Link>}
                      </li>
                    ))}
                </ul>
              </>
            ) : (
              <p>You have this one.</p>
            )}
            <div className="row">
              <button type="button" className="btn" onClick={again}>
                <Icon name="retry" size={18} /> {slug ? 'Try again' : 'Ten more'}
              </button>
              {lesson && (
                <Link className="btn" to={`${base}/learn/${lesson.slug}`}>
                  Back to the lesson
                </Link>
              )}
              {nextLesson && (
                <Link className="btn primary" to={`${base}/learn/${nextLesson.slug}`}>
                  Next: {nextLesson.title}
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="count">
              Question {at + 1} of {items.length}
              {!slug && `, from ${q.from}`}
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
                  <strong>{choice === q.answer ? 'Correct.' : 'Not quite.'}</strong> <Text>{q.why}</Text>
                </p>
                <button type="button" className="btn primary" autoFocus onClick={() => setAt(at + 1)}>
                  {at === items.length - 1 ? 'See your score' : 'Next question'}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
