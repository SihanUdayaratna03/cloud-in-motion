import { useCloud } from '../clouds/context';
import { areas, type Area } from '../clouds/notes';
import type { Service } from '../clouds/types';
import { ServiceBadge } from '../components/Badge';
import { Footer } from '../components/Footer';
import { Icon } from '../engine/icons';
import { Shape } from '../engine/Shapes';
import { t } from '../i18n';
import { Link } from '../lib/router';

/** The object that stands for an area in every lesson picture. */
export function AreaMark({ area, size = 72 }: { area: Area; size?: number }) {
  return (
    <svg className={`area-mark node cat-${area.cat}`} viewBox="-44 -78 88 104" width={size} height={size * 1.18} aria-hidden="true">
      <Shape node={{ id: area.id, kind: area.kind, icon: area.icon, cat: area.cat, x: 0, y: 0 }} />
    </svg>
  );
}

function Note({ service: s }: { service: Service }) {
  const cloud = useCloud();
  return (
    <li>
      <ServiceBadge icon={s.icon} cat={s.cat} />
      <h3>{s.name}</h3>
      <div>
        <p>{s.what}</p>
        <dl>
          <div>
            <dt>{t('Use it when')}</dt>
            <dd>{s.when}</dd>
          </div>
          <div>
            <dt>{t('On {cloud}', { cloud: cloud.other })}</dt>
            <dd>{s.twin}</dd>
          </div>
        </dl>
      </div>
      {s.lesson && (
        <Link to={`/${cloud.id}/learn/${s.lesson}`} aria-label={`${t('Open the lesson')}: ${s.name}`}>
          {t('Open the lesson')}
        </Link>
      )}
    </li>
  );
}

export function Notes({ all }: { all: boolean }) {
  const cloud = useCloud();
  const shown = cloud.services.filter((s) => all || s.first);
  const groups = areas.map((area) => ({ area, list: shown.filter((s) => s.area === area.name) })).filter((g) => g.list.length);
  const count = cloud.services.filter((s) => s.first).length;

  return (
    <main className="page notes">
      <header>
        <h1>{t('What each {cloud} service does', { cloud: cloud.name })}</h1>
        <p>{t('Read this before the lessons. You do not need to remember it. It is enough to know which name does which job.')}</p>
        <div className="notes-bar">
          <div className="switch" role="group" aria-label={t('How many notes')}>
            <Link to={`/${cloud.id}/notes`} keepScroll aria-current={!all ? 'page' : undefined}>
              {t('Start with these {n}', { n: count })}
            </Link>
            <Link to={`/${cloud.id}/notes/all`} keepScroll aria-current={all ? 'page' : undefined}>
              {t('All {n}', { n: cloud.services.length })}
            </Link>
          </div>
          <Link className="btn primary" to={`/${cloud.id}/learn/${cloud.lessons[0].slug}`}>
            {t('Start the first lesson')}
            <Icon name="right" size={18} />
          </Link>
        </div>
      </header>
      {groups.map(({ area, list }) => (
        <section key={area.id} aria-labelledby={`area-${area.id}`}>
          <div className="area-head">
            <AreaMark area={area} />
            <h2 id={`area-${area.id}`}>{t(area.name)}</h2>
            <p>{t(area.about)}</p>
          </div>
          <ul>
            {list.map((s) => (
              <Note key={s.name} service={s} />
            ))}
          </ul>
        </section>
      ))}
      <Footer />
    </main>
  );
}
