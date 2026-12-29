import { useState, type FormEvent } from 'react';
import { Footer } from '../components/Footer';
import { Trouble } from '../components/Trouble';
import { Icon } from '../engine/icons';
import { cloudListNow, t } from '../i18n';
import { useExams } from '../lib/exam';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';
import { createCode, deleteCopy, leave, openCode, useSync } from '../lib/sync';
import { examId } from './Exam';

function Clouds() {
  const { seen } = useProgress();
  const exams = useExams();
  return (
    <div className="progress-clouds">
      {cloudListNow().map((c) => {
        const done = (slug: string) => (seen[`${c.id}/${slug}`]?.length ?? 0) >= c.lessons.find((l) => l.slug === slug)!.steps.length;
        const next = c.lessons.find((l) => !done(l.slug));
        const started = c.lessons.some((l) => seen[`${c.id}/${l.slug}`]?.length);
        const at = next ? (seen[`${c.id}/${next.slug}`]?.length ?? 0) : 0;
        return (
          <section key={c.id} aria-labelledby={`progress-${c.id}`}>
            <h2 id={`progress-${c.id}`}>{c.name}</h2>
            <ul>
              {c.levels.map((level, k) => {
                const n = level.slugs.filter(done).length;
                const certificate = exams.certificate[examId(c, k)];
                return (
                  <li key={level.name}>
                    <strong>{t(level.name)}</strong>
                    <progress max={level.slugs.length} value={n} aria-label={t(level.name)} />
                    <span>{t('{n} of {all} lessons', { n, all: level.slugs.length })}</span>
                    {certificate && (
                      <Link to={`/${c.id}/exam/${level.name.toLowerCase()}`}>
                        <Icon name="certificate" size={18} /> {t('Certificate, {n}%', { n: certificate.score })}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            {next && (
              <Link className="btn" to={`/${c.id}/learn/${next.slug}/${at + 1}`}>
                {started ? t('Go on: {lesson}', { lesson: next.title }) : t('Start: {lesson}', { lesson: next.title })}
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Devices() {
  const { code, status, gone } = useSync();
  const [typed, setTyped] = useState('');
  const [state, setState] = useState<'' | 'busy' | { failed: string }>('');
  const [sure, setSure] = useState(false);

  const run = async (work: () => Promise<string | undefined>) => {
    setState('busy');
    const failed = await work();
    setState(failed ? { failed } : '');
    if (!failed) setSure(false);
  };
  const join = (e: FormEvent) => {
    e.preventDefault();
    void run(() => openCode(typed));
  };
  const busy = state === 'busy';
  const trouble =
    typeof state === 'object' &&
    (state.failed === 'unknown' ? (
      <p role="alert" className="trouble">
        {t('No progress is kept under this code. Check the letters and digits.')}
      </p>
    ) : (
      <Trouble code={state.failed} />
    ));

  if (code)
    return (
      <section className="devices">
        <h2>{t('Your code')}</h2>
        <p className="sync-code">{code}</p>
        <p>{t('Open this page on another device and type the code there. Lessons, scores and certificates then stay the same on both.')}</p>
        <p>{t('Write it down. There is no account and no e-mail address, so a lost code cannot be sent to you again.')}</p>
        <p className="hint" role="status">
          {status === 'busy'
            ? t('Saving')
            : status === 'offline'
              ? t('The server does not answer now. Your progress is safe here, and is sent later.')
              : t('Everything is saved.')}
        </p>
        {sure ? (
          <>
            <p>{t('The copy on the server is deleted. What you did stays on each device. Certificates stay valid.')}</p>
            <div className="row">
              <button type="button" className="btn primary" disabled={busy} onClick={() => run(deleteCopy)}>
                {t('Delete the copy')}
              </button>
              <button type="button" className="btn" onClick={() => setSure(false)}>
                {t('Keep it')}
              </button>
            </div>
          </>
        ) : (
          <div className="row">
            <button type="button" className="btn" onClick={leave}>
              {t('Stop on this device')}
            </button>
            <button type="button" className="btn" onClick={() => setSure(true)}>
              {t('Delete the copy on the server')}
            </button>
          </div>
        )}
        {trouble}
      </section>
    );

  return (
    <section className="devices">
      <h2>{t('Use it on more than one device')}</h2>
      {gone && <p role="alert">{t('The copy was deleted on another device. What you did is still here.')}</p>}
      <p>{t('Your progress is kept in this browser only. Get a code, and you can go on with it on your phone or another computer.')}</p>
      <button type="button" className="btn primary big" disabled={busy} onClick={() => run(createCode)}>
        {t('Get a code')}
      </button>
      <form className="rename" onSubmit={join}>
        <label>
          <strong>{t('I have a code already')}</strong>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="XXXX-XXXX-XXXX"
            required
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          {t('Open my progress')}
        </button>
      </form>
      {trouble}
    </section>
  );
}

export function Progress() {
  return (
    <main className="page progress-page">
      <h1>{t('Your progress')}</h1>
      <Clouds />
      <Devices />
      <section className="devices">
        <h2>{t('What the server keeps')}</h2>
        <p>{t('Names are encrypted, each with a key that the server does not keep. Somebody who steals the database cannot read them.')}</p>
        <ul className="kept">
          <li>
            {t(
              'For an exam: the name and the date, until you hand it in. If you do not pass, the name is deleted. Your answers stay, without a name.',
            )}
          </li>
          <li>
            {t('For a certificate: the name, the date and the score. Only its number opens it. You can remove it on the page of the exam.')}
          </li>
          <li>{t('For a code: which steps you have seen, your practice scores and your certificates. Only the code opens it.')}</li>
          <li>{t('For a report: the message and the address of the page.')}</li>
        </ul>
        <p>
          {t(
            'No e-mail address, no advertising and no tracking. Your internet address is not kept. To stop misuse, the site only counts how often it asks for something, in a form that cannot be read back.',
          )}
        </p>
      </section>
      <Footer />
    </main>
  );
}
