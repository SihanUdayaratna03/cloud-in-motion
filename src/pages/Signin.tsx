import { useEffect, useRef, useState } from 'react';
import { Footer } from '../components/Footer';
import { Trouble } from '../components/Trouble';
import { t } from '../i18n';
import { finishSignIn } from '../lib/account';
import { go, Link } from '../lib/router';
import { mine, take } from '../lib/sync';
import { SignInButton } from './Progress';

/** Where Google sends the browser back. */
export function Signin() {
  const [failed, setFailed] = useState<string>();
  const once = useRef(false);

  useEffect(() => {
    if (once.current) return;
    once.current = true;
    const { hash } = location;
    // The token leaves the address at once, so that it is not kept in the history or shown to anybody.
    history.replaceState(null, '', '/signin');
    const sent = mine();
    void finishSignIn(hash, sent).then((r) => {
      if ('failed' in r) return setFailed(r.failed);
      try {
        if (r.progress) take(r.progress, sent);
      } catch {
        /* Whatever did not come over now comes with the next save. */
      }
      go(r.back, { replace: true });
    });
  }, []);

  return (
    <main className="page exam">
      {!failed ? (
        <p role="status" className="lead">
          {t('Signing you in')}
        </p>
      ) : (
        <>
          <h1>{t(failed === 'cancelled' ? 'You did not sign in' : 'The sign-in did not work')}</h1>
          {failed === 'expired' ? (
            <p className="lead">{t('This sign-in is too old or was not started here. Start it again.')}</p>
          ) : failed === 'unverified' ? (
            <p className="lead">
              {t('Google has not verified the e-mail address of this account. Verify it with Google, or use another account.')}
            </p>
          ) : failed === 'cancelled' ? (
            <p className="lead">{t('Nothing was saved. You can go on without an account.')}</p>
          ) : failed === 'credential' || failed === 'google' ? (
            <p className="lead">{t('Google did not confirm who you are. Start the sign-in again.')}</p>
          ) : (
            <Trouble code={failed} />
          )}
          <div className="row">
            <SignInButton />
            <Link className="btn" to="/">
              {t('Back to the start')}
            </Link>
          </div>
        </>
      )}
      <Footer />
    </main>
  );
}
