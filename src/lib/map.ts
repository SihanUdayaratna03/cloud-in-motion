import { useCallback, useMemo } from 'react';
import type { Cloud } from '../clouds/types';
import type { StageState } from '../engine/types';
import { t } from '../i18n';
import { go } from './router';

/** Everything on a cloud's home map, switched on. */
export const useMapState = (cloud: Cloud): StageState =>
  useMemo(() => {
    const { scene, flows } = cloud.home;
    return { visible: new Set([...scene.plates, ...scene.nodes, ...scene.links].map((x) => x.id)), flows };
  }, [cloud]);

/** Buildings on the map open lessons. */
export function usePick(cloud: Cloud) {
  const pick = useCallback(
    (id: string) => {
      const slug = cloud.home.places[id];
      if (slug) go(`/${cloud.id}/learn/${slug}`);
    },
    [cloud],
  );
  const pickLabel = useCallback(
    (id: string) => {
      const lesson = cloud.lessons.find((l) => l.slug === cloud.home.places[id]);
      return lesson && t('Lesson: {lesson}', { lesson: lesson.title });
    },
    [cloud],
  );
  return { pick, pickLabel };
}
