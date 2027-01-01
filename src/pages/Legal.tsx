import { Footer } from '../components/Footer';
import { t } from '../i18n';
import { Link } from '../lib/router';

const UPDATED = '1 January 2027';

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="page legal">
      <h1>{title}</h1>
      <p className="hint">{t('Last changed on {date}.', { date: UPDATED })}</p>
      {children}
      <Footer />
    </main>
  );
}

export function Privacy() {
  return (
    <Page title={t('Privacy policy')}>
      <p className="lead">
        {t(
          'Cloud in Motion is a free learning site by Sihan Udayaratna, a student in Sri Lanka. It keeps as little about you as it can, and sells nothing.',
        )}
      </p>
      <h2>{t('Without an account')}</h2>
      <p>{t('Your progress, your practice scores and your settings stay in your own browser. The site does not know who you are.')}</p>
      <h2>{t('When you sign in with Google')}</h2>
      <p>
        {t(
          'Google tells the site your name, your e-mail address and an id of your Google account. The site asks for nothing more: not your contacts, files, photos or mail.',
        )}
      </p>
      <ul>
        <li>
          {t(
            'The server keeps your name, your e-mail address and your progress, encrypted with a key that comes from your Google account. It does not keep that key, nor the id itself.',
          )}
        </li>
        <li>{t('Your browser keeps a session token, which lets you stay signed in for 30 days. There are no cookies.')}</li>
        <li>
          {t(
            'When you sign out, your progress leaves this browser too, and comes back when you sign in again. Somebody else who signs in on the same computer does not get it.',
          )}
        </li>
        <li>{t('Delete your account on the profile page, and all of it is deleted from the server at once.')}</li>
        <li>{t('An account that nobody uses for two years is deleted by itself.')}</li>
      </ul>
      <h2>{t('Exams and certificates')}</h2>
      <p>
        {t(
          'For an exam the server keeps the name and the date that you type, until you hand it in. If you pass, they are on your certificate, which anybody with its number can see. If you do not pass, the name is deleted. Your answers stay, without a name, so that weak questions can be improved.',
        )}
      </p>
      <p>{t('An exam that you never hand in is deleted after three days, with the name.')}</p>
      <h2>{t('When you report a mistake')}</h2>
      <p>{t('Your message and the page it is about are kept for up to a year. Please leave personal details out of it.')}</p>
      <h2>{t('What is never done')}</h2>
      <ul>
        <li>{t('No advertising, no tracking and no analytics.')}</li>
        <li>{t('Nothing is sold or given to anybody.')}</li>
        <li>
          {t(
            'Your internet address is not stored. To stop misuse, only a count of requests is kept, in a form that cannot be read back, for one day.',
          )}
        </li>
      </ul>
      <h2>{t('Who else is involved')}</h2>
      <p>
        {t(
          'Vercel runs the site and its server, Neon keeps the database in Singapore, and Google checks who signs in. Each of them has its own privacy policy.',
        )}
      </p>
      <h2>{t('Questions')}</h2>
      <p>
        {t('Use "Report a mistake" at the bottom of any page, or write to the support address on the Google sign-in screen.')}{' '}
        <Link to="/terms">{t('Read the terms of use')}</Link>
      </p>
    </Page>
  );
}

export function Terms() {
  return (
    <Page title={t('Terms of use')}>
      <p className="lead">{t('Cloud in Motion is free. By using it, you agree to these few rules.')}</p>
      <ul>
        <li>
          {t(
            'Learn as much as you like, alone or with your class. Do not attack the site, or try to break its exams or the accounts of others.',
          )}
        </li>
        <li>
          {t(
            'Take an exam yourself, and give your own real name. A certificate shows what you learned here. It is not an AWS or Microsoft certification.',
          )}
        </li>
        <li>
          {t(
            'The lessons are written with care, but they can be wrong or out of date. Check the official documentation before you build something that matters.',
          )}
        </li>
        <li>{t('The site is offered as it is. It can change, stop or lose data, so download your certificates.')}</li>
        <li>{t('AWS and Azure belong to Amazon and Microsoft. This site is not made or endorsed by them.')}</li>
      </ul>
      <p>
        <Link to="/privacy">{t('Read how your data is handled')}</Link>
      </p>
    </Page>
  );
}
