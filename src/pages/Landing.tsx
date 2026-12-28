import { cloudList, clouds } from '../clouds';
import { twins } from '../clouds/twins';
import type { CloudId } from '../clouds/types';
import { Footer } from '../components/Footer';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';
import { Journey } from './Journey';

interface Row {
  aws?: string;
  azure?: string;
}

/** Lines both clouds up, so that lessons about the same idea share a row. */
function rowsOf(level: number): Row[] {
  const left = clouds.aws.levels[level].slugs;
  const right = [...clouds.azure.levels[level].slugs];
  const rows: Row[] = left.map((aws) => {
    const twin = twins.find((t) => t.aws.lesson === aws)?.azure.lesson;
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
  const l = clouds[cloud].lessons.find((x) => x.slug === slug)!;
  const short = twins.find((t) => t[cloud].lesson === slug)?.[cloud].name ?? l.title;
  const done = (seen[`${cloud}/${slug}`]?.length ?? 0) >= l.steps.length;
  return (
    <Link className={`station ${cloud}${joined ? ' joined' : ''}${done ? ' done' : ''}`} to={`/${cloud}/learn/${slug}`} title={l.blurb}>
      <span>{short}</span>
      {done && <span className="sr">, finished</span>}
    </Link>
  );
}

function LineMap() {
  return (
    <section className="lines" aria-labelledby="lines-title">
      <header>
        <h2 id="lines-title">Two clouds, one route</h2>
        <p>
          Ride the AWS line, the Azure line, or change between them. Where the lines are joined, both lessons teach the same idea under
          another name.
        </p>
      </header>
      <div className="line-levels">
        {clouds.aws.levels.map((level, i) => (
          <section key={level.name} aria-labelledby={`line-${i}`}>
            <h3 id={`line-${i}`}>{level.name}</h3>
            <p>{level.about}</p>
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
      <LineMap />
      <section className="more" aria-label="More to use">
        <Link to="/aws/playground">
          <strong>Build it, then break it</strong>
          <span>Design a web app, send it 10,000 requests a second and pull the plug on a data centre. Four missions wait for you.</span>
        </Link>
        <Link to="/compare">
          <strong>Switching sides?</strong>
          <span>{twins.length} ideas side by side, each with the one difference that catches people out.</span>
        </Link>
        <Link to="/aws/reference">
          <strong>Look up any service</strong>
          <span>
            {cloudList.map((c) => `${c.services.length} on ${c.name}`).join(' and ')}, with their match on the other cloud and the ones that
            are being shut down.
          </span>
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
        <h1 id="pairs-title">Same ideas, different names</h1>
        <p>Know one side and you already know most of the other. The last column is what catches people out.</p>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="AWS and Azure side by side">
          <table>
            <thead>
              <tr>
                <th scope="col">The idea</th>
                <th scope="col">AWS</th>
                <th scope="col">Azure</th>
                <th scope="col">What is different</th>
              </tr>
            </thead>
            <tbody>
              {twins.map((t) => (
                <tr key={t.idea}>
                  <th scope="row">{t.idea}</th>
                  <td>
                    <Link to={`/aws/learn/${t.aws.lesson}`}>{t.aws.name}</Link>
                  </td>
                  <td>
                    <Link to={`/azure/learn/${t.azure.lesson}`}>{t.azure.name}</Link>
                  </td>
                  <td>{t.differs}</td>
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
