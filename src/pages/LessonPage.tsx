import { useEffect, useMemo, useRef, useState } from 'react';
import { ServiceBadge } from '../components/Badge';
import { Command } from '../components/Command';
import { Report } from '../components/Report';
import { Text } from '../components/Text';
import { Icon } from '../engine/icons';
import { visibleAt } from '../engine/scene';
import { Stage } from '../engine/Stage';
import type { Lesson, StageState } from '../engine/types';
import { go, Link } from '../lib/router';
import { markSeen, useProgress } from '../lib/store';
import { useCloud } from '../clouds/context';
import { t, twinOf } from '../i18n';

export function LessonPage({ lesson, step }: { lesson: Lesson; step: number }) {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const key = `${cloud.id}/${lesson.slug}`;
  const s = lesson.steps[step];
  const twin = twinOf(cloud.id, lesson.slug);
  const level = cloud.levels.find((l) => l.slugs.includes(lesson.slug));
  const at = cloud.lessons.indexOf(lesson);
  const next = cloud.lessons[at + 1];
  const tools = step === 0 ? cloud.services.filter((x) => x.lesson === lesson.slug) : [];
  const last = step === lesson.steps.length - 1;
  const seen = useProgress().seen[key] ?? [];
  const [playing, setPlaying] = useState(true);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const to = (i: number) => `${base}/learn/${lesson.slug}/${i + 1}`;
  const forward = last ? (next ? `${base}/learn/${next.slug}` : `${base}/practice/${lesson.slug}`) : to(step + 1);

  const state: StageState = useMemo(
    () => ({
      visible: visibleAt(lesson.scene, lesson.steps, step),
      focus: s.focus,
      down: s.down,
      flows: s.flows,
      notes: s.notes,
    }),
    [lesson, step, s],
  );

  useEffect(() => {
    markSeen(key, step);
    panel.current?.scrollTo(0, 0);
    if (moved.current) panel.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    moved.current = true;
  }, [key, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.('input, textarea, select, pre')) return;
      if (e.key === 'ArrowRight') go(forward, { keepScroll: true });
      if (e.key === 'ArrowLeft' && step > 0) go(to(step - 1), { keepScroll: true });
      if (e.key === ' ' && !(e.target as HTMLElement).closest?.('button, a')) {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <main className="lesson">
      <section className="view" aria-label={t('Picture')}>
        <div className="lesson-title">
          <Link to={base} className="crumb">
            {level && t(level.name)}: {t(lesson.group)}
          </Link>
          <h1>{lesson.title}</h1>
        </div>
        <Stage def={lesson.scene} state={state} label={`${lesson.title}: ${s.title}`} playing={playing} />
        {!!s.flows?.length && (
          <button type="button" className="pause" onClick={() => setPlaying(!playing)}>
            <Icon name={playing ? 'pause' : 'play'} size={16} />
            <span>{t(playing ? 'Pause' : 'Play')}</span>
          </button>
        )}
      </section>

      <nav className="rail" aria-label={t('Steps')}>
        <ol>
          {lesson.steps.map((x, i) => (
            <li key={x.title} className={i < step ? 'past' : i === step ? 'now' : ''}>
              <Link to={to(i)} keepScroll aria-current={i === step ? 'step' : undefined} data-seen={seen.includes(i) || undefined}>
                <i aria-hidden="true" />
                <span>{x.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <aside className="panel" aria-label={t('Explanation')}>
        <div className="panel-body" ref={panel}>
          <p className="where">
            <span className={`kind kind-${s.kind.replace(/ /g, '-').toLowerCase()}`}>{t(s.kind)}</span>
            <span>{t('Step {n} of {all}', { n: step + 1, all: lesson.steps.length })}</span>
          </p>
          <h2 tabIndex={-1}>{s.title}</h2>
          {!!tools.length && (
            <dl className="tools-here" aria-label={t('In this lesson')}>
              {tools.map((x) => (
                <div key={x.name}>
                  <ServiceBadge icon={x.icon} cat={x.cat} size={40} />
                  <dt>{x.name}</dt>
                  <dd>{x.what}</dd>
                </div>
              ))}
            </dl>
          )}
          {s.body.map((p) => (
            <p key={p}>
              <Text>{p}</Text>
            </p>
          ))}
          {s.list && (
            <ol className="sequence">
              {s.list.map((p) => (
                <li key={p}>
                  <Text>{p}</Text>
                </li>
              ))}
            </ol>
          )}
          {s.compare && (
            <div className="compare">
              {s.compare.map((c) => (
                <section key={c.title}>
                  <h3>{c.title}</h3>
                  <ul>
                    {c.items.map((i) => (
                      <li key={i}>
                        <Text>{i}</Text>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
          {s.cmd && <Command {...s.cmd} />}
          {s.points && (
            <ul className="points">
              {s.points.map((p) => (
                <li key={p}>
                  <Icon name="check" size={18} />
                  <span>
                    <Text>{p}</Text>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {s.plain && (
            <div className="plain">
              <h3>{t('Think of it like this')}</h3>
              <p>
                <Text>{s.plain}</Text>
              </p>
            </div>
          )}
          {last && twin && (
            <div className="plain">
              <h3>{t('Same idea on {cloud}', { cloud: cloud.other })}</h3>
              <p>
                <Link to={twin.to}>{twin.name}</Link>. {twin.differs}
              </p>
            </div>
          )}
          {last && (
            <Link className="check-link" to={`${base}/practice/${lesson.slug}`}>
              {t('Check yourself with {n} questions', { n: lesson.quiz.length })}
            </Link>
          )}
          {last && <Report />}
        </div>
        <div className="moves">
          <Link className="btn" to={step > 0 ? to(step - 1) : base} keepScroll={step > 0}>
            <Icon name="left" size={18} />
            {t(step > 0 ? 'Back' : 'All lessons')}
          </Link>
          <Link className="btn primary" to={forward} keepScroll={!last}>
            {last ? (next ? t('Next: {lesson}', { lesson: next.title }) : t('Practice')) : t('Next')}
            <Icon name="right" size={18} />
          </Link>
        </div>
      </aside>
    </main>
  );
}
