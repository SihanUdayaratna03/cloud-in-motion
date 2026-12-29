import { useCloud } from '../clouds/context';
import { lessonIcons } from '../clouds/lesson-icons';
import type { CloudId } from '../clouds/types';
import { ICONS } from '../engine/icons';
import type { Cat } from '../engine/types';

interface Props {
  icon: string;
  cat: Cat;
  size?: number;
  cloud: CloudId;
}

/**
 * The icon of a service or a lesson. AWS icons are the front of a block, Azure icons a rounded key,
 * so that they belong to the pictures in the lessons. The name always stands next to it.
 */
export function Badge({ icon, cat, size = 44, cloud }: Props) {
  const [x, y, k] = cloud === 'aws' ? [19, 25, 1.02] : [22, 20.5, 1.12];
  return (
    <svg className={`badge cat-${cat}`} data-cloud={cloud} viewBox="0 0 44 44" width={size} height={size} aria-hidden="true">
      {cloud === 'aws' ? (
        <>
          <path className="b-lit" d="M2.500 9 9 2.500H41.500L35.500 9z" />
          <path className="b-dark" d="M35.500 9l6-6.500V35l-6 6.500z" />
          <path className="b-face" d="M2.500 9h33v32.500h-33z" />
        </>
      ) : (
        <>
          <rect className="b-dark" x="1.500" y="4" width="41" height="38.500" rx="11" />
          <rect className="b-face" x="1.500" y="1.500" width="41" height="38" rx="11" />
        </>
      )}
      <path className="b-glyph" d={ICONS[icon]} transform={`translate(${x} ${y}) scale(${k}) translate(-12 -12)`} />
    </svg>
  );
}

/** The same, inside a page that belongs to one cloud. */
export function ServiceBadge(props: Omit<Props, 'cloud'>) {
  return <Badge {...props} cloud={useCloud().id} />;
}

export function LessonBadge({ slug, cloud, size }: { slug: string; cloud: CloudId; size?: number }) {
  return <Badge {...lessonIcons[slug]} cloud={cloud} size={size} />;
}
