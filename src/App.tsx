import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { isCloud } from './clouds';
import { CloudContext } from './clouds/context';
import type { Cloud } from './clouds/types';
import { Crash } from './components/Crash';
import { Header } from './components/Header';
import { ShapeDefs } from './engine/Shapes';
import { cloudsNow, t, useLang } from './i18n';
import { Link, usePath } from './lib/router';
import { Compare, Landing } from './pages/Landing';

// Every page but the start loads when it is first opened, so the start comes up fast.
const CloudHome = lazy(() => import('./pages/CloudHome').then((m) => ({ default: m.CloudHome })));
const Exam = lazy(() => import('./pages/Exam').then((m) => ({ default: m.Exam })));
const CertificatePage = lazy(() => import('./pages/CertificatePage').then((m) => ({ default: m.CertificatePage })));
const LessonPage = lazy(() => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })));
const Notes = lazy(() => import('./pages/Notes').then((m) => ({ default: m.Notes })));
const Playground = lazy(() => import('./pages/Playground').then((m) => ({ default: m.Playground })));
const Practice = lazy(() => import('./pages/Practice').then((m) => ({ default: m.Practice })));
const Scenarios = lazy(() => import('./pages/Scenarios').then((m) => ({ default: m.Scenarios })));
const Progress = lazy(() => import('./pages/Progress').then((m) => ({ default: m.Progress })));
const Signin = lazy(() => import('./pages/Signin').then((m) => ({ default: m.Signin })));
const Reference = lazy(() => import('./pages/Reference').then((m) => ({ default: m.Reference })));
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })));

const NAME = 'Cloud in Motion';

function inside(cloud: Cloud, area?: string, slug?: string, step?: string) {
  const known = slug ? cloud.lessons.find((l) => l.slug === slug) : undefined;
  if (!area) return { title: t('Learn {cloud}', { cloud: cloud.name }), page: <CloudHome /> };
  if (area === 'learn' && known) {
    const n = Math.min(Math.max(parseInt(step ?? '1', 10) || 1, 1), known.steps.length);
    return {
      title: t('{lesson}, step {n}', { lesson: known.title, n }),
      page: <LessonPage key={known.slug} lesson={known} step={n - 1} />,
    };
  }
  if (area === 'notes') return { title: t('What each {cloud} service does', { cloud: cloud.name }), page: <Notes all={slug === 'all'} /> };
  if (area === 'playground') return { title: t('{cloud} playground', { cloud: cloud.name }), page: <Playground /> };
  if (area === 'practice' && (!slug || known))
    return { title: t('{cloud} practice', { cloud: cloud.name }), page: <Practice key={slug ?? 'mixed'} slug={slug} /> };
  if (area === 'exam') {
    const level = cloud.levels.findIndex((l) => l.name.toLowerCase() === slug);
    if (level < 0) return null;
    return {
      title: t('{cloud} exam: {level}', { cloud: cloud.name, level: t(cloud.levels[level].name) }),
      page: <Exam key={`${cloud.id}${level}`} level={level} />,
    };
  }
  if (area === 'scenarios')
    return { title: t('{cloud} design scenarios', { cloud: cloud.name }), page: <Scenarios key={slug ?? 'all'} slug={slug} /> };
  if (area === 'reference') return { title: t('{cloud} reference', { cloud: cloud.name }), page: <Reference tab={slug} /> };
  return null;
}

function route(path: string) {
  const clouds = cloudsNow();
  const [first, ...rest] = path.split('/').filter(Boolean);
  if (!first) return { title: t('Learn AWS and Azure, visually'), page: <Landing /> };
  if (first === 'compare') return { title: t('AWS and Azure side by side'), page: <Compare /> };
  if (first === 'progress' || first === 'profile') return { title: t('Your progress'), page: <Progress /> };
  if (first === 'signin') return { title: t('Signing you in'), page: <Signin /> };
  if (first === 'privacy') return { title: t('Privacy policy'), page: <Privacy /> };
  if (first === 'terms') return { title: t('Terms of use'), page: <Terms /> };
  if (first === 'certificate')
    return { title: t('Check a certificate'), page: <CertificatePage key={rest[0]} number={rest[0] && decodeURIComponent(rest[0])} /> };
  if (isCloud(first)) {
    const hit = inside(clouds[first], ...rest);
    if (hit) return { ...hit, cloud: clouds[first] };
  }
  return {
    title: t('Not found'),
    page: (
      <main className="page missing">
        <h1>{t('There is no page here')}</h1>
        <p>{t('The link may be old or mistyped. Start again from one of these:')}</p>
        <p className="row">
          <Link className="btn" to="/aws">
            {t('{cloud} lessons', { cloud: 'AWS' })}
          </Link>
          <Link className="btn" to="/azure">
            {t('{cloud} lessons', { cloud: 'Azure' })}
          </Link>
        </p>
      </main>
    ),
  };
}

export function App() {
  const path = usePath();
  useLang();
  const { title, page, cloud } = route(path) as ReturnType<typeof route> & { cloud?: Cloud };

  useLayoutEffect(() => {
    document.documentElement.dataset.cloud = cloud?.id ?? 'both';
  }, [cloud]);
  useEffect(() => {
    document.title = `${title} | ${NAME}`;
  }, [title]);
  useEffect(() => {
    // One address for each page, without the language or other extras after a question mark.
    document.querySelector('link[rel=canonical]')?.setAttribute('href', `https://cloud-in-motion.vercel.app${path}`);
  }, [path]);

  return (
    <CloudContext value={cloud ?? null}>
      <a className="skip" href="#main">
        {t('Skip to content')}
      </a>
      <ShapeDefs />
      <Header path={path} cloud={cloud} />
      <div id="main" tabIndex={-1} key={cloud?.id ?? 'both'}>
        <Crash path={path}>
          <Suspense fallback={<main className="page loading" aria-busy="true" />}>{page}</Suspense>
        </Crash>
      </div>
    </CloudContext>
  );
}
