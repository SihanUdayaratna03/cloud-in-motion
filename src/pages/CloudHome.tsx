import { useCloud } from '../clouds/context';
import { Footer } from '../components/Footer';
import { Stage } from '../engine/Stage';
import { useMapState, usePick } from '../lib/map';
import { Link } from '../lib/router';
import { useProgress } from '../lib/store';

export function CloudHome() {
  const cloud = useCloud();
  const base = `/${cloud.id}`;
  const progress = useProgress();
  const seen = (slug: string) => progress.seen[`${cloud.id}/${slug}`] ?? [];
  const best = (slug: string) => progress.best[`${cloud.id}/${slug}`];
  const { pick, pickLabel } = usePick(cloud);
  const state = useMapState(cloud);

  const open = cloud.lessons.filter((l) => seen(l.slug).length < l.steps.length);
  const resume = open.find((l) => seen(l.slug).length > 0) ?? open[0] ?? cloud.lessons[0];
  const started = cloud.lessons.some((l) => seen(l.slug).length > 0);
  const finished = (slugs: string[]) => slugs.filter((s) => !open.some((l) => l.slug === s)).length;

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>{cloud.home.headline}</h1>
          <p>{cloud.home.lead}</p>
          <div className="hero-actions">
            <Link
              className="btn primary big"
              to={`${base}/learn/${resume.slug}/${started ? Math.min(seen(resume.slug).length + 1, resume.steps.length) : 1}`}
            >
              {started ? `Continue: ${resume.title}` : 'Start the first lesson'}
            </Link>
            <Link className="btn big" to={`${base}/playground`}>
              Break things in the playground
            </Link>
          </div>
          <p className="hint">Every building on the map opens a lesson.</p>
        </div>
        <Stage def={cloud.home.scene} state={state} label={`Map of ${cloud.name}`} onPick={pick} pickLabel={pickLabel} maxScale={1.6} />
      </section>

      <section className="path" id="lessons" aria-labelledby="path-title">
        <div className="path-head">
          <h2 id="path-title">{cloud.lessons.length} lessons, from zero to industry level</h2>
          <nav aria-label="Levels">
            {cloud.levels.map((level) => (
              <a key={level.name} href={`#${level.name.toLowerCase()}`}>
                <strong>{level.name}</strong>
                <span>
                  {finished(level.slugs)} of {level.slugs.length} done
                </span>
                <progress max={level.slugs.length} value={finished(level.slugs)} aria-label={`${level.name} progress`} />
              </a>
            ))}
          </nav>
        </div>
        {cloud.levels.map((level) => (
          <section className="level" key={level.name} id={level.name.toLowerCase()} aria-labelledby={`${level.name}-title`}>
            <header>
              <h3 id={`${level.name}-title`}>{level.name}</h3>
              <p>{level.about}</p>
            </header>
            <ol start={cloud.lessons.findIndex((l) => l.slug === level.slugs[0]) + 1}>
              {level.slugs.map((slug) => {
                const l = cloud.lessons.find((x) => x.slug === slug)!;
                return (
                  <li key={slug}>
                    <Link to={`${base}/learn/${slug}`}>
                      <span className="num">{cloud.lessons.indexOf(l) + 1}</span>
                      <span className="what">
                        <strong>{l.title}</strong>
                        <span>{l.blurb}</span>
                        <span className="tail">
                          <span className="meter" aria-label={`${seen(slug).length} of ${l.steps.length} steps seen`} role="img">
                            {l.steps.map((s, i) => (
                              <i key={s.title} className={seen(slug).includes(i) ? 'full' : ''} />
                            ))}
                          </span>
                          {best(slug) !== undefined && (
                            <span>
                              Quiz {best(slug)}/{l.quiz.length}
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </section>
      <Footer />
    </main>
  );
}
