import { useEffect, useLayoutEffect } from 'react';
import { clouds, isCloud } from './clouds';
import { CloudContext } from './clouds/context';
import type { Cloud } from './clouds/types';
import { Header } from './components/Header';
import { Link, usePath } from './lib/router';
import { CloudHome } from './pages/CloudHome';
import { Compare, Landing } from './pages/Landing';
import { LessonPage } from './pages/LessonPage';
import { Playground } from './pages/Playground';
import { Practice } from './pages/Practice';
import { Reference } from './pages/Reference';

const NAME = 'Cloud in Motion';

function inside(cloud: Cloud, area?: string, slug?: string, step?: string) {
  const known = slug ? cloud.lessons.find((l) => l.slug === slug) : undefined;
  if (!area) return { title: `Learn ${cloud.name}`, page: <CloudHome /> };
  if (area === 'learn' && known) {
    const n = Math.min(Math.max(parseInt(step ?? '1', 10) || 1, 1), known.steps.length);
    return { title: `${known.title}, step ${n}`, page: <LessonPage key={known.slug} lesson={known} step={n - 1} /> };
  }
  if (area === 'playground') return { title: `${cloud.name} playground`, page: <Playground /> };
  if (area === 'practice' && (!slug || known))
    return { title: `${cloud.name} practice`, page: <Practice key={slug ?? 'mixed'} slug={slug} /> };
  if (area === 'reference') return { title: `${cloud.name} reference`, page: <Reference tab={slug} /> };
  return null;
}

function route(path: string) {
  const [first, ...rest] = path.split('/').filter(Boolean);
  if (!first) return { title: 'Learn AWS and Azure, visually', page: <Landing /> };
  if (first === 'compare') return { title: 'AWS and Azure side by side', page: <Compare /> };
  if (isCloud(first)) {
    const hit = inside(clouds[first], ...rest);
    if (hit) return { ...hit, cloud: clouds[first] };
  }
  return {
    title: 'Not found',
    page: (
      <main className="page missing">
        <h1>There is no page here</h1>
        <p>The link may be old or mistyped. Start again from one of these:</p>
        <p className="row">
          <Link className="btn" to="/aws">
            AWS lessons
          </Link>
          <Link className="btn" to="/azure">
            Azure lessons
          </Link>
        </p>
      </main>
    ),
  };
}

export function App() {
  const path = usePath();
  const { title, page, cloud } = route(path) as ReturnType<typeof route> & { cloud?: Cloud };

  useLayoutEffect(() => {
    document.documentElement.dataset.cloud = cloud?.id ?? 'both';
  }, [cloud]);
  useEffect(() => {
    document.title = `${title} | ${NAME}`;
  }, [title]);

  return (
    <CloudContext value={cloud ?? null}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} cloud={cloud} />
      <div id="main" tabIndex={-1} key={cloud?.id ?? 'both'}>
        {page}
      </div>
    </CloudContext>
  );
}
