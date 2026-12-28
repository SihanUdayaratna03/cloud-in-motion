import { cloudList } from '../clouds';
import { twins } from '../clouds/twins';
import type { Cloud } from '../clouds/types';
import { Footer } from '../components/Footer';
import { Stage } from '../engine/Stage';
import { useMapState, usePick } from '../lib/map';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';

function Door({ cloud }: { cloud: Cloud }) {
  const state = useMapState(cloud);
  const { pick, pickLabel } = usePick(cloud);
  const { seen } = useProgress();
  const done = cloud.lessons.filter((l) => (seen[`${cloud.id}/${l.slug}`]?.length ?? 0) >= l.steps.length).length;
  return (
    <section className="door" data-cloud={cloud.id} aria-labelledby={`door-${cloud.id}`}>
      <div className="door-text">
        <h2 id={`door-${cloud.id}`}>{cloud.name}</h2>
        <p>{done ? `${done} of ${cloud.lessons.length} lessons finished` : cloud.home.door}</p>
        <Link className="btn primary big" to={`/${cloud.id}`}>
          {done ? `Continue with ${cloud.name}` : `Learn ${cloud.name}`}
        </Link>
      </div>
      <Stage def={cloud.home.scene} state={state} label={`Map of ${cloud.name}`} onPick={pick} pickLabel={pickLabel} signs={false} />
    </section>
  );
}

export function Landing() {
  return (
    <main className="landing">
      <div className="landing-head">
        <h1>Learn the cloud by watching it work</h1>
        <p>Animated lessons for complete beginners, in plain words. Pick one cloud and start. The ideas carry over to the other.</p>
      </div>
      <div className="doors">
        {cloudList.map((c) => (
          <Door key={c.id} cloud={c} />
        ))}
      </div>
      <CompareTable />
      <Footer />
    </main>
  );
}

export function CompareTable({ as: H = 'h2' }: { as?: 'h1' | 'h2' }) {
  return (
    <section className="pairs" aria-labelledby="pairs-title">
      <H id="pairs-title">Same ideas, different names</H>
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
  );
}

export function Compare() {
  return (
    <main className="landing">
      <CompareTable as="h1" />
      <Footer />
    </main>
  );
}
