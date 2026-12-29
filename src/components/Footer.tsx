import { cloudList } from '../clouds';
import { t } from '../i18n';

export function Footer() {
  return (
    <footer className="foot">
      <p>
        {t(
          'Cloud in Motion is an independent learning project. It is not made or endorsed by Amazon Web Services or Microsoft. Service names belong to their owners. Limits and prices change, so check the official documentation before you build.',
        )}
      </p>
      <p className="foot-links">
        {cloudList.map((c) => (
          <a key={c.id} href={c.docs}>
            {t('{cloud} documentation', { cloud: c.name })}
          </a>
        ))}
        <a href="https://github.com/SihanUdayaratna03/cloud-in-motion">{t('Source code on GitHub')}</a>
      </p>
    </footer>
  );
}
