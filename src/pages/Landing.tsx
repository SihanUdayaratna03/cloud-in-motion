import { cloudList } from '../clouds';
import { twins } from '../clouds/twins';
import type { CloudId } from '../clouds/types';
import { LessonBadge } from '../components/Badge';
import { Footer } from '../components/Footer';
import { cloudsNow, t, twinsNow } from '../i18n';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';
import { Journey } from './Journey';

interface Row {
  aws?: string;
  azure?: string;
}

/** Lines both clouds up, so that lessons about the same idea share a row. */
function rowsOf(level: number): Row[] {
  const clouds = cloudsNow();
  const left = clouds.aws.levels[level].slugs;
  const right = [...clouds.azure.levels[level].slugs];
  const rows: Row[] = left.map((aws) => {
    const twin = twins.find((x) => x.aws.lesson === aws)?.azure.lesson;
    if (!twin || !right.includes(twin)) return { aws };
    right.splice(right.indexOf(twin), 1);
    return { aws, azure: twin };
  });
  // A lesson without a partner here goes next to another one on the other side, or gets its own row.
  for (const azure of right) {
    const before = clouds.azure.levels[level].slugs.indexOf(azure);
    rows.splice(Math.min(before, rows.length), 0, { azure });
  }
  return rows;
}

function Station({ cloud, slug, joined }: { cloud: CloudId; slug?: string; joined: boolean }) {
  const { seen } = useProgress();
  if (!slug) return <span className={`station ${cloud} empty`} aria-hidden="true" />;
  const l = cloudsNow()[cloud].lessons.find((x) => x.slug === slug)!;
  const short = twins.find((x) => x[cloud].lesson === slug)?.[cloud].name ?? l.title;
  const done = (seen[`${cloud}/${slug}`]?.length ?? 0) >= l.steps.length;
  return (
    <Link className={`station ${cloud}${joined ? ' joined' : ''}${done ? ' done' : ''}`} to={`/${cloud}/learn/${slug}`} title={l.blurb}>
      <span>{short}</span>
      {done && <span className="sr">, {t('finished')}</span>}
    </Link>
  );
}

const STEPS = [
  {
    title: 'Read what each tool does',
    text: 'Short notes, in plain words. One sentence for the job, one for when to use it.',
    to: '/notes',
  },
  {
    title: 'Watch it work, step by step',
    text: 'Each lesson moves one picture and explains one thing at a time. Start with Beginner.',
    to: '',
  },
  {
    title: 'Check that you understood',
    text: 'Three questions after every lesson, with the reason behind each answer.',
    to: '/practice',
  },
];

/** The order to learn in, for each cloud on its own. */
function Path() {
  return (
    <section className="learn-path" aria-labelledby="path-title">
      <h2 id="path-title">{t('New to the cloud? Learn in this order')}</h2>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="num">{i + 1}</span>
            <div>
              <h3>{t(s.title)}</h3>
              <p>{t(s.text)}</p>
              <p className="both">
                {cloudList.map((c) => (
                  <Link key={c.id} data-cloud={c.id} className="btn" to={`/${c.id}${s.to}`} aria-label={`${c.name}: ${t(s.title)}`}>
                    {c.name}
                  </Link>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function LineMap() {
  return (
    <section className="lines" aria-labelledby="lines-title">
      <header>
        <h2 id="lines-title">{t('Two clouds, one route')}</h2>
        <p>
          {t(
            'Ride the AWS line, the Azure line, or change between them. Where the lines are joined, both lessons teach the same idea under another name.',
          )}
        </p>
      </header>
      <div className="line-levels">
        {cloudsNow().aws.levels.map((level, i) => (
          <section key={level.name} aria-labelledby={`line-${i}`}>
            <h3 id={`line-${i}`}>{t(level.name)}</h3>
            <p>{t(level.about)}</p>
            <div className="line-heads" aria-hidden="true">
              <b data-cloud="aws">AWS</b>
              <b data-cloud="azure">Azure</b>
            </div>
            <ul>
              {rowsOf(i).map((r) => (
                <li key={`${r.aws}${r.azure}`} className={r.aws && r.azure ? 'pair' : ''}>
                  <Station cloud="aws" slug={r.aws} joined={!!r.azure} />
                  <Station cloud="azure" slug={r.azure} joined={!!r.aws} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <main className="landing">
      <Journey />
      <Path />
      <LineMap />
      <section className="more" aria-label={t('More to use')}>
        <Link to="/aws/playground">
          <strong>{t('Build it, then break it')}</strong>
          <span>
            {t('Design a web app, send it 10,000 requests a second and pull the plug on a data centre. Four missions wait for you.')}
          </span>
        </Link>
        <Link to="/compare">
          <strong>{t('Switching sides?')}</strong>
          <span>{t('{n} ideas side by side, each with the one difference that catches people out.', { n: twins.length })}</span>
        </Link>
      </section>
      <Footer />
    </main>
  );
}

export function Compare() {
  return (
    <main className="landing">
      <section className="pairs" aria-labelledby="pairs-title">
        <h1 id="pairs-title">{t('Same ideas, different names')}</h1>
        <p>{t('Know one side and you already know most of the other. The last column is what catches people out.')}</p>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t('AWS and Azure side by side')}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t('The idea')}</th>
                <th scope="col">AWS</th>
                <th scope="col">Azure</th>
                <th scope="col">{t('What is different')}</th>
              </tr>
            </thead>
            <tbody>
              {twinsNow().map((x) => (
                <tr key={x.idea}>
                  <th scope="row">{x.idea}</th>
                  <td>
                    <Link to={`/aws/learn/${x.aws.lesson}`}>
                      <LessonBadge slug={x.aws.lesson} cloud="aws" size={32} />
                      <span>{x.aws.name}</span>
                    </Link>
                  </td>
                  <td>
                    <Link to={`/azure/learn/${x.azure.lesson}`}>
                      <LessonBadge slug={x.azure.lesson} cloud="azure" size={32} />
                      <span>{x.azure.name}</span>
                    </Link>
                  </td>
                  <td>{x.differs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Footer />
    </main>
  );
}
