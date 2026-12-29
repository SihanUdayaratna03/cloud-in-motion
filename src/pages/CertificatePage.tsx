import { useEffect, useState, type FormEvent } from 'react';
import { RULES, type Certificate as Data } from '../../shared/exam';
import { Certificate } from '../components/Certificate';
import { Footer } from '../components/Footer';
import { Trouble } from '../components/Trouble';
import { Icon } from '../engine/icons';
import { t } from '../i18n';
import { call, codeOf } from '../lib/api';
import { longDate, titleOf } from '../lib/certificate';
import { go, Link } from '../lib/router';

/** Where anybody can see whether a certificate is real. */
export function CertificatePage({ number }: { number?: string }) {
  const [found, setFound] = useState<Data | { failed: string }>();
  const [typed, setTyped] = useState(number ?? '');
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!number) return;
    let here = true;
    setFound(undefined);
    call<Data>('GET', `certificate?number=${encodeURIComponent(number)}`).then(
      (c) => here && setFound(c),
      (e) => here && setFound({ failed: codeOf(e) }),
    );
    return () => {
      here = false;
    };
  }, [number, round]);

  const look = (e: FormEvent) => {
    e.preventDefault();
    const next = typed.trim().toUpperCase().replace(/\s+/g, '-');
    if (next === number) setRound(round + 1);
    else go(`/certificate/${encodeURIComponent(next)}`);
  };

  if (found && !('failed' in found))
    return (
      <main className="page exam">
        <h1 className="genuine">
          <Icon name="check" size={34} /> {t('This certificate is real')}
        </h1>
        <p className="lead">
          {t('{name} passed this exam with {n}% on {date}.', { name: found.name, n: found.score, date: longDate(found.date) })}
        </p>
        <dl className="exam-facts plain-facts">
          <div>
            <dt>{t('Exam')}</dt>
            <dd>{titleOf(found)}</dd>
          </div>
          <div>
            <dt>{t('Certificate number')}</dt>
            <dd>{found.number}</dd>
          </div>
        </dl>
        <section className="certificate">
          <Certificate c={found} />
        </section>
        <section className="relearn">
          <h2>{t('What it stands for')}</h2>
          <p>
            {t(
              'The exam has {n} questions, mostly practical, and {minutes} minutes. It takes {pass}% to pass. The server sets the questions, keeps the time and marks the answers. Nobody watches the person who takes it, and it is not an AWS or Microsoft certification.',
              { n: RULES.questions, minutes: RULES.minutes, pass: RULES.pass },
            )}
          </p>
          <p>
            <Link to={`/${found.cloud}`}>{t('See the lessons behind this exam')}</Link>
          </p>
        </section>
        <Footer />
      </main>
    );

  return (
    <main className="page exam">
      <h1>{t('Check a certificate')}</h1>
      <p className="lead">{t('Type the number at the bottom right of the certificate to see whether it is real.')}</p>
      <form className="rename look" onSubmit={look}>
        <label>
          <strong>{t('Certificate number')}</strong>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="AWS-1-XXXXXXXX"
            required
            maxLength={30}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </label>
        <button type="submit" className="btn primary">
          {t('Check')}
        </button>
      </form>
      {number && !found && (
        <p role="status" className="hint">
          {t('Looking for {number}', { number })}
        </p>
      )}
      {found &&
        (found.failed === 'unknown' ? (
          <p role="alert" className="trouble">
            {t('There is no certificate with the number {number}. Check the letters and digits, or it may have been removed.', {
              number: number!,
            })}
          </p>
        ) : (
          <Trouble code={found.failed} />
        ))}
      <Footer />
    </main>
  );
}
