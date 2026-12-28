import { Stage } from '../engine/Stage';
import { Link } from '../lib/router';
import { useMapState, usePick } from '../lib/map';
import { useProgress } from '../lib/store';
import { useCloud } from '../clouds/context';
import { Footer } from '../components/Footer';

export function CloudHome() {
  const site = useCloud();
  const base = `/${site.id}`;
  const progress = useProgress();
  const seen = (slug: string) => progress.seen[`${site.id}/${slug}`];
  const best = (slug: string) => progress.best[`${site.id}/${slug}`];
  const steps = (slug: string) => seen(slug)?.length ?? 0;
  const { pick, pickLabel } = usePick(site);
  const open = site.lessons.filter((l) => steps(l.slug) < l.steps.length);
  const resume = open.find((l) => steps(l.slug) > 0) ?? open[0] ?? site.lessons[0];
  const started = site.lessons.some((l) => steps(l.slug) > 0);
  const groups = [...new Set(site.lessons.map((l) => l.group))];

  const state = useMapState(site);

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>{site.home.headline}</h1>
          <p>{site.home.lead}</p>
          <div className="hero-actions">
            <Link
              className="btn primary big"
              to={`${base}/learn/${resume.slug}/${started ? Math.min(steps(resume.slug) + 1, resume.steps.length) : 1}`}
            >
              {started ? `Continue: ${resume.title}` : 'Start the first lesson'}
            </Link>
            <Link className="btn big" to={`${base}/playground`}>
              Break things in the playground
            </Link>
          </div>
          <p className="hint">Every building on the map opens a lesson.</p>
        </div>
        <Stage def={site.home.scene} state={state} label={`Map of ${site.name}`} onPick={pick} pickLabel={pickLabel} maxScale={1.6} />
      </section>

      <section className="path" id="lessons" aria-labelledby="path-title">
        <h2 id="path-title">{site.lessons.length} lessons, in the order that makes sense</h2>
        {groups.map((g) => (
          <div className="group" key={g}>
            <h3>{g}</h3>
            <ol start={site.lessons.findIndex((l) => l.group === g) + 1}>
              {site.lessons
                .filter((l) => l.group === g)
                .map((l) => {
                  const n = steps(l.slug);
                  return (
                    <li key={l.slug}>
                      <Link to={`${base}/learn/${l.slug}`}>
                        <span className="num">{site.lessons.indexOf(l) + 1}</span>
                        <span className="what">
                          <strong>{l.title}</strong>
                          <span>{l.blurb}</span>
                        </span>
                        <span className="meter" aria-label={`${n} of ${l.steps.length} steps seen`} role="img">
                          {l.steps.map((s, i) => (
                            <i key={s.title} className={seen(l.slug)?.includes(i) ? 'full' : ''} />
                          ))}
                        </span>
                        <span className="score">{best(l.slug) !== undefined ? `Quiz ${best(l.slug)}/${l.quiz.length}` : ''}</span>
                      </Link>
                    </li>
                  );
                })}
            </ol>
          </div>
        ))}
      </section>

      <Footer />
    </main>
  );
}
