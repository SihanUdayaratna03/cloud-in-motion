import { useEffect, useMemo, useRef, useState } from 'react';
import { go } from '../lib/router';
import { cloudList } from '../clouds';
import { lessonIcons } from '../clouds/lesson-icons';
import { cloudListNow, t, useLang } from '../i18n';
import { Icon } from '../engine/icons';
import type { Cat } from '../engine/types';
import { Badge } from './Badge';
import type { Cloud, CloudId } from '../clouds/types';

interface Hit {
  icon?: { icon: string; cat: Cat };
  cloud: CloudId;
  lesson: boolean;
  title: string;
  where: string;
  to: string;
  hay: string;
}

/** English words always count, because service names and most cloud terms are English in every language. */
function buildIndex(): Hit[] {
  return cloudListNow().flatMap((c, k) => {
    const en = cloudList[k];
    return [
      ...c.lessons.map((l, i) => ({
        cloud: c.id,
        title: l.title,
        where: t('{cloud} lesson', { cloud: c.name }),
        lesson: true,
        icon: lessonIcons[l.slug],
        to: `/${c.id}/learn/${l.slug}`,
        hay: `${c.name} ${l.title} ${l.blurb} ${l.learn.join(' ')} ${en.lessons[i].title} ${en.lessons[i].blurb}`,
      })),
      ...c.levels.map((l) => ({
        cloud: c.id,
        title: t('{level} exam and certificate', { level: t(l.name) }),
        where: c.name,
        lesson: true,
        icon: { icon: 'certificate', cat: 'neutral' as const },
        to: `/${c.id}/exam/${l.name.toLowerCase()}`,
        hay: `${c.name} ${l.name} exam test certificate ${t(l.name)}`,
      })),
      ...c.lessons.flatMap((l, i) =>
        l.steps
          .map((s, n) => ({
            cloud: c.id,
            title: s.title,
            where: `${c.name}, ${l.title}`,
            lesson: false,
            to: `/${c.id}/learn/${l.slug}/${n + 1}`,
            hay: `${c.name} ${s.title} ${l.title} ${s.body.join(' ')} ${en.lessons[i].steps[n].title}`,
          }))
          .slice(0, -1),
      ),
      ...c.services.map((s) => ({
        cloud: c.id,
        title: s.name,
        icon: { icon: s.icon, cat: s.cat },
        where: t('{cloud} service', { cloud: c.name }),
        lesson: false,
        to: s.lesson ? `/${c.id}/learn/${s.lesson}` : `/${c.id}/notes/all`,
        hay: `${c.name} ${s.name} ${s.what} ${s.twin}`,
      })),
      ...c.glossary.map((g, i) => ({
        cloud: c.id,
        title: g.term,
        where: t('{cloud} glossary', { cloud: c.name }),
        lesson: false,
        to: `/${c.id}/reference/glossary`,
        hay: `${c.name} ${g.term} ${g.means} ${en.glossary[i].means}`,
      })),
    ];
  });
}

/** Searches both clouds, with the one you are in first. */
export function Search({ cloud, onClose }: { cloud?: Cloud; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const lang = useLang();
  const index = useMemo(buildIndex, [lang]);

  useEffect(() => {
    box.current?.showModal();
  }, []);

  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return index.filter((h) => h.lesson && (!cloud || h.cloud === cloud.id)).slice(0, 8);
    return index
      .map((h) => {
        const title = h.title.toLowerCase();
        const hay = h.hay.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return null;
        const score = words.reduce(
          (n, w) => n + (title.startsWith(w) ? 6 : title.includes(w) ? 4 : 0),
          (h.lesson ? 2 : 0) + (cloud && h.cloud === cloud.id ? 5 : 0),
        );
        return { h, score };
      })
      .filter((x) => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.h);
  }, [q, cloud, index]);

  const open = (h?: Hit) => {
    if (!h) return;
    onClose();
    go(h.to);
  };

  return (
    <dialog ref={box} className="search" aria-label={t('Search')} onClose={onClose} onClick={(e) => e.target === box.current && onClose()}>
      <div className="search-in">
        <input
          autoFocus
          type="search"
          placeholder={t('Search lessons, services and terms')}
          aria-label={t('Search lessons, services and terms')}
          role="combobox"
          aria-expanded="true"
          aria-controls="hits"
          aria-activedescendant={hits[at] ? `hit-${at}` : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const n = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length);
              setAt(n);
              document.getElementById(`hit-${n}`)?.scrollIntoView({ block: 'nearest' });
            }
            if (e.key === 'Enter') open(hits[at]);
          }}
        />
        <ul id="hits" role="listbox" aria-label={t('Results')}>
          {hits.map((h, i) => (
            <li
              key={`${h.where}${h.title}${h.to}`}
              id={`hit-${i}`}
              role="option"
              aria-selected={i === at}
              onMouseMove={() => i !== at && setAt(i)}
              onClick={() => open(h)}
            >
              {h.icon ? <Badge {...h.icon} cloud={h.cloud} size={32} /> : <Icon name="doc" size={20} />}
              <strong>{h.title}</strong>
              <span>{h.where}</span>
            </li>
          ))}
        </ul>
        {!hits.length && <p className="none">{t('Nothing matches “{q}”. Try a service name, such as S3 or Blob Storage.', { q })}</p>}
      </div>
    </dialog>
  );
}
