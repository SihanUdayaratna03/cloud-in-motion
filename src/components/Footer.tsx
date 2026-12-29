import { cloudList } from '../clouds';
import { t } from '../i18n';
import { Link } from '../lib/router';
import { Report } from './Report';

export function Footer() {
  return (
    <footer className="foot">
      <p>
        {t(
          'Cloud in Motion is an independent learning project. It is not made or endorsed by Amazon Web Services or Microsoft. Service names belong to their owners. Limits and prices change, so check the official documentation before you build.',
        )}
      </p>
      <div className="foot-links">
        {cloudList.map((c) => (
          <a key={c.id} href={c.docs}>
            {t('{cloud} documentation', { cloud: c.name })}
          </a>
        ))}
        <a href="https://github.com/SihanUdayaratna03/cloud-in-motion">{t('Source code on GitHub')}</a>
        <Link to="/certificate">{t('Check a certificate')}</Link>
        <Link to="/privacy">{t('Privacy policy')}</Link>
        <Link to="/terms">{t('Terms of use')}</Link>
        <Report />
      </div>
    </footer>
  );
}
