import { useState, type FormEvent } from 'react';
import { Footer } from '../components/Footer';
import { Trouble } from '../components/Trouble';
import { Icon } from '../engine/icons';
import { cloudListNow, t } from '../i18n';
import { useExams } from '../lib/exam';
import { Link } from '../lib/router';
import { examId, lessonState, levelDone } from '../lib/learning';
import { useProgress } from '../lib/store';
import { deleteAccount, signOut, startSignIn, useAccount } from '../lib/account';
import { createCode, deleteCopy, leave, openCode, useSaving, useSync } from '../lib/sync';

function Bar({ n, all, label }: { n: number; all: number; label: string }) {
  return (
    <span className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={all} aria-valuenow={n}>
      <span style={{ width: `${all ? (n / all) * 100 : 0}%` }} />
    </span>
  );
}

/** Where somebody is with each cloud, and what comes next. */
function Clouds() {
  const { seen, designs } = useProgress();
  const exams = useExams();
  return (
    <div className="cloud-cards">
      {cloudListNow().map((c) => {
        const states = c.lessons.map((l) => lessonState(c, l.slug, seen));
        const done = states.filter((x) => x.state === 'done').length;
        const next = states.find((x) => x.state === 'started') ?? states.find((x) => x.state !== 'done');
        const percent = Math.round((done / c.lessons.length) * 100);
        return (
          <article key={c.id} className="cloud-card" data-line={c.id} aria-labelledby={`progress-${c.id}`}>
            <header>
              <h3 id={`progress-${c.id}`}>{c.name}</h3>
              <p className="cloud-percent">
                <strong>{percent}%</strong>
                <span>{t('{n} of {all} lessons', { n: done, all: c.lessons.length })}</span>
              </p>
            </header>
            <ul className="cloud-levels">
              {c.levels.map((level, k) => {
                const { n, all } = levelDone(c, k, seen);
                const certificate = exams.certificate[examId(c, k)];
                const to = `/${c.id}/exam/${level.name.toLowerCase()}`;
                return (
                  <li key={level.name}>
                    <strong>{t(level.name)}</strong>
                    <Bar n={n} all={all} label={t(level.name)} />
                    <span className="count">
                      {n}/{all}
                    </span>
                    {certificate ? (
                      <Link className="exam-state passed" to={to}>
                        <Icon name="certificate" size={16} /> {t('Passed, {n}%', { n: certificate.score })}
                      </Link>
                    ) : n >= all ? (
                      <Link className="exam-state open" to={to}>
                        <Icon name="checklist" size={16} /> {t('Take the exam')}
                      </Link>
                    ) : (
                      <span className="exam-state locked">
                        <Icon name="lock" size={16} /> {t('Exam locked')}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="designs-line">
              <Icon name="sitemap" size={16} />
              <Link to={`/${c.id}/scenarios`}>
                {t('Design scenarios approved: {n}', {
                  n: Object.entries(designs).filter(([k, v]) => k.startsWith(`${c.id}/`) && v >= 70).length,
                })}
              </Link>
            </p>
            {next ? (
              <Link className="btn primary continue" to={`/${c.id}/learn/${next.lesson.slug}${next.n ? `/${next.n + 1}` : ''}`}>
                <span>
                  <small>{next.n ? t('Go on with') : done ? t('Next lesson') : t('Start with')}</small>
                  {next.lesson.title}
                </span>
                <Icon name="right" size={20} />
              </Link>
            ) : (
              <p className="all-done">
                <Icon name="check" size={18} /> {t('Every lesson is finished.')}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Certificates() {
  const exams = useExams();
  const clouds = cloudListNow();
  const mine = Object.values(exams.certificate).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <section className="profile-block" aria-labelledby="certificates-title">
      <h2 id="certificates-title">{t('Certificates')}</h2>
      {mine.length ? (
        <ul className="my-certificates">
          {mine.map((x) => {
            const c = clouds.find((y) => y.id === x.cloud)!;
            return (
              <li key={x.number}>
                <Link to={`/certificate/${encodeURIComponent(x.number)}`} data-line={x.cloud}>
                  <Icon name="certificate" size={28} />
                  <span>
                    <strong>{t('{cloud} {level}', { cloud: c.name, level: t(c.levels[x.level].name) })}</strong>
                    <small>
                      {x.score}% ·{' '}
                      {new Date(`${x.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
                      {x.number}
                    </small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty">{t('None yet. Finish the lessons of a level, then pass its exam with 70% to get one.')}</p>
      )}
    </section>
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
      <section className="profile-block devices">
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
    <section className="profile-block devices">
      <h2>{t('No Google account? Use a code')}</h2>
      {gone && <p role="alert">{t('The copy was deleted on another device. What you did is still here.')}</p>}
      <p>{t('Get a code, and type it on your phone or another computer to go on there. No account and no e-mail address.')}</p>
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

function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join('')
    .toUpperCase();
  return (
    <span className="initials" aria-hidden="true">
      {letters || '?'}
    </span>
  );
}

/** The button that sends the browser to Google, and why it could not. */
export function SignInButton({ big }: { big?: boolean }) {
  const [state, setState] = useState<'' | 'busy' | { failed: string }>('');
  const go = async () => {
    setState('busy');
    const failed = await startSignIn(location.pathname === '/signin' ? '/profile' : location.pathname);
    setState(failed ? { failed } : 'busy');
  };
  return (
    <>
      <button type="button" className={`btn primary google ${big ? 'big' : ''}`} disabled={state === 'busy'} onClick={go}>
        <Icon name="user" size={20} /> {t(state === 'busy' ? 'Opening Google' : 'Continue with Google')}
      </button>
      {typeof state === 'object' && <Trouble code={state.failed} />}
    </>
  );
}

function Welcome() {
  return (
    <section className="welcome">
      <div>
        <h2>{t('Keep your progress on every device')}</h2>
        <p>
          {t(
            'Sign in, and your lessons, scores and certificates follow you to your phone and any other computer. Your name is filled in for the exams.',
          )}
        </p>
      </div>
      <div className="welcome-go">
        <SignInButton big />
        <p className="hint">
          {t('Google tells the site only your name and your e-mail address.')} <Link to="/privacy">{t('Read the privacy policy')}</Link>
        </p>
      </div>
    </section>
  );
}

function Me({ name, email, since }: { name: string; email: string; since: string }) {
  const saving = useSaving();
  const [form, setForm] = useState<'' | 'delete'>('');
  const [state, setState] = useState<'' | 'busy' | { failed: string }>('');
  const remove = async () => {
    setState('busy');
    const failed = await deleteAccount();
    setState(failed ? { failed } : '');
  };
  const when = new Date(since.length === 10 ? `${since}T12:00:00` : since).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return (
    <>
      <header className="profile-head">
        <Initials name={name} />
        <div className="who">
          <h1>{name}</h1>
          <p>{email}</p>
          <ul className="facts">
            <li>
              <Icon name="shield-check" size={16} /> {t('Signed in with Google')}
            </li>
            <li>
              <Icon name="history" size={16} /> {t('Member since {date}', { date: when })}
            </li>
            <li role="status" className={`saved ${saving}`}>
              <Icon name={saving === 'offline' ? 'clock' : 'check'} size={16} />{' '}
              {saving === 'busy' ? t('Saving') : saving === 'offline' ? t('Saved here, sent later') : t('Everything is saved')}
            </li>
          </ul>
        </div>
        <button type="button" className="btn" onClick={() => signOut()}>
          <Icon name="exit" size={18} /> {t('Sign out')}
        </button>
      </header>

      <section className="profile-block" aria-labelledby="learning-title">
        <h2 id="learning-title">{t('Your learning')}</h2>
        <Clouds />
      </section>
      <Certificates />

      <section className="profile-block" aria-labelledby="account-title">
        <h2 id="account-title">{t('Account')}</h2>
        <div className="settings">
          <div className="setting">
            <div>
              <h3>{t('Sign out on all devices')}</h3>
              <p>{t('For a phone you lost, or a computer that others use. Every device has to sign in again.')}</p>
            </div>
            <button type="button" className="btn" onClick={() => signOut(true)}>
              {t('Sign out everywhere')}
            </button>
          </div>
          <div className="setting danger">
            <div>
              <h3>{t('Delete your account')}</h3>
              <p>
                {t(
                  'Your name, your e-mail address and your progress are deleted from the server and from this browser. Certificates stay valid for anybody with their number. To remove one, do it on the page of its exam before you delete the account.',
                )}
              </p>
              {form === 'delete' && (
                <div className="row confirm">
                  <button type="button" className="btn bad" disabled={state === 'busy'} onClick={remove}>
                    {t('Delete it for good')}
                  </button>
                  <button type="button" className="btn" onClick={() => setForm('')}>
                    {t('Keep it')}
                  </button>
                </div>
              )}
              {typeof state === 'object' && <Trouble code={state.failed} />}
            </div>
            {form !== 'delete' && (
              <button type="button" className="btn bad-line" onClick={() => setForm('delete')}>
                {t('Delete account')}
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Kept() {
  return (
    <section className="profile-block" aria-labelledby="kept-title">
      <h2 id="kept-title">{t('Your data')}</h2>
      <ul className="data-facts">
        <li>
          <Icon name="lock" size={22} />
          <span>{t('Names and e-mail addresses are encrypted, with keys that the server does not keep.')}</span>
        </li>
        <li>
          <Icon name="eye" size={22} />
          <span>{t('No advertising, no tracking, and no password to leak.')}</span>
        </li>
        <li>
          <Icon name="cross" size={22} />
          <span>{t('Delete your account or a certificate whenever you like.')}</span>
        </li>
      </ul>
      <p>
        <Link to="/privacy">{t('Read the whole privacy policy')}</Link>
      </p>
    </section>
  );
}

export function Progress() {
  const account = useAccount();
  return (
    <main className="page profile">
      {account ? (
        <Me {...account.profile} />
      ) : (
        <>
          <h1>{t('Your progress')}</h1>
          <p className="lead">{t('Kept in this browser. Nothing to sign up for to learn.')}</p>
          <Welcome />
          <section className="profile-block" aria-labelledby="learning-title">
            <h2 id="learning-title">{t('Your learning')}</h2>
            <Clouds />
          </section>
          <Certificates />
          <Devices />
        </>
      )}
      <Kept />
      <Footer />
    </main>
  );
}
