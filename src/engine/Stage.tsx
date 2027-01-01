import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { t } from '../i18n';
import { Icon } from './icons';
import {
  boundsOf,
  depth,
  facing,
  flowPath,
  heightAt,
  LIFT,
  layoutSigns,
  linkPoints,
  noteAnchor,
  onGround,
  place,
  plateLevel,
  pts,
  signAnchor,
  signWidth,
  type Box,
  type Pt,
  type Turn,
} from './iso';
import { Shape } from './Shapes';
import type { SceneDef, StageState } from './types';

interface Props {
  def: SceneDef;
  state: StageState;
  label: string;
  playing?: boolean;
  /** Turns nodes into buttons. */
  onPick?: (id: string) => void;
  pickLabel?: (id: string) => string | undefined;
  maxScale?: number;
  /** What a node is when it can be picked: a way to a lesson, or a switch. */
  pickRole?: 'link' | 'button';
  /** On a phone, let the camera go where the focus is. */
  follow?: boolean;
  /** Name tags under the nodes. */
  signs?: boolean;
  /** Let people turn the scene: drag with a mouse, or use the buttons. */
  turnable?: boolean;
}

/** Degrees the scene turns for each pixel dragged, and for each press of a button. */
const PER_PX = Math.PI / 360;
const STEP = Math.PI / 4;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Stage({
  def,
  state,
  label,
  playing = true,
  onPick,
  pickLabel,
  maxScale = 1.35,
  pickRole = 'link',
  follow = !onPick,
  signs: wantSigns = true,
  turnable = false,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const view = useRef<Box | null>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  const { visible, focus, down, flows, notes } = state;
  const narrow = !!size && size[0] < 560;
  const [angle, setAngle] = useState(0);
  // While the scene is turning, the camera follows at once instead of easing.
  const turning = useRef(false);
  const drag = useRef<{ x: number; a: number; moved: boolean; id: number } | null>(null);
  const swallow = useRef(false);
  const tween = useRef(0);
  // The scene turns about the middle of its ground.
  const centre = useMemo(() => {
    const items = def.plates.length
      ? def.plates.flatMap((p): Pt[] => [
          [p.x, p.y],
          [p.x + p.w, p.y + p.d],
        ])
      : def.nodes.map((n): Pt => [n.x, n.y]);
    const xs = items.map((p) => p[0]);
    const ys = items.map((p) => p[1]);
    return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 };
  }, [def]);
  const turn: Turn | undefined = angle ? { a: angle, ...centre } : undefined;

  /** Ease the scene to an angle, or go at once when motion is reduced. */
  const turnTo = (goal: number) => {
    cancelAnimationFrame(tween.current);
    const from = angle;
    if (reduced()) {
      setAngle(goal);
      return;
    }
    const t0 = performance.now();
    turning.current = true;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 420);
      setAngle(from + (goal - from) * (1 - (1 - k) ** 3));
      if (k < 1) tween.current = requestAnimationFrame(tick);
      else turning.current = false;
    };
    tween.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(tween.current), []);

  const down$ = (e: React.PointerEvent) => {
    if (!turnable || e.button !== 0 || e.pointerType === 'touch') return;
    cancelAnimationFrame(tween.current);
    swallow.current = false;
    drag.current = { x: e.clientX, a: angle, moved: false, id: e.pointerId };
  };
  const move$ = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    if (!d.moved) {
      d.moved = true;
      turning.current = true;
      wrap.current?.setPointerCapture(e.pointerId);
      wrap.current?.classList.add('is-turning');
    }
    setAngle(d.a + dx * PER_PX);
  };
  const up$ = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    swallow.current = true;
    turning.current = false;
    wrap.current?.classList.remove('is-turning');
    if (wrap.current?.hasPointerCapture(e.pointerId)) wrap.current.releasePointerCapture(e.pointerId);
  };
  // A phone-sized map has no room for names. The list below it has them all.
  const signs = wantSigns && !(narrow && !follow);

  useLayoutEffect(() => {
    const el = wrap.current!;
    const read = () => setSize([el.clientWidth, el.clientHeight]);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Frame what matters. On a phone the camera goes to the parts the step is about.
  const fit = useMemo(() => {
    if (!size?.[0] || !size[1]) return null;
    const [cw, ch] = size;
    const ids = narrow && focus?.length && follow ? focus : visible;
    const sign = (narrow ? 0.86 : 1) * (signs ? 1 : 0);
    let scale = 1;
    let goal: Box | null = null;
    for (let pass = 0; pass < 3; pass++) {
      const b = boundsOf(def, ids, notes, sign / scale, turn);
      if (!b) return null;
      const pad = narrow ? 12 : 34;
      scale = Math.min((cw - pad * 2) / (b.x1 - b.x0), (ch - pad * 2) / (b.y1 - b.y0), maxScale);
      const mx = (b.x0 + b.x1) / 2;
      const my = (b.y0 + b.y1) / 2;
      goal = { x0: mx - cw / scale / 2, y0: my - ch / scale / 2, x1: mx + cw / scale / 2, y1: my + ch / scale / 2 };
    }
    return { goal: goal!, k: (narrow ? 0.86 : 1) / scale };
  }, [def, visible, focus, notes, size, narrow, maxScale, follow, signs, angle, centre]);

  const nudge = useMemo(
    () => (fit ? layoutSigns(def, visible, notes, fit.k, narrow ? focus : undefined, turn) : {}),
    [def, visible, notes, fit, narrow, focus, angle, centre],
  );

  useEffect(() => {
    if (!fit || !size) return;
    const [cw] = size;
    const { goal } = fit;
    const put = (v: Box) => {
      view.current = v;
      svg.current?.setAttribute('viewBox', `${v.x0} ${v.y0} ${v.x1 - v.x0} ${v.y1 - v.y0}`);
      svg.current?.style.setProperty('--k', String(((v.x1 - v.x0) / cw) * (narrow ? 0.86 : 1)));
    };
    const from = view.current;
    if (!from || reduced() || turning.current) {
      put(goal);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / 650));
      const e = 1 - (1 - t) ** 3;
      const mix = (a: number, b: number) => a + (b - a) * e;
      put({ x0: mix(from.x0, goal.x0), y0: mix(from.y0, goal.y0), x1: mix(from.x1, goal.x1), y1: mix(from.y1, goal.y1) });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fit, size, narrow]);

  useEffect(() => {
    if (playing) svg.current?.unpauseAnimations();
    else svg.current?.pauseAnimations();
  }, [playing]);

  const nodes = useMemo(() => [...def.nodes].sort((a, b) => depth(turn, a.x, a.y) - depth(turn, b.x, b.y)), [def, angle, centre]);
  const plates = useMemo(() => def.plates.map((p) => ({ p, level: plateLevel(def, p) })).sort((a, b) => a.level - b.level), [def]);
  const onIds = (id: string) => (visible.has(id) ? 'on' : 'off');
  const dim = (id: string) => (focus?.length && !focus.includes(id) ? ' dim' : '');
  const busy = new Set((flows ?? []).flatMap((f) => f.path.map((p) => p.replace(/^-/, ''))));

  return (
    <div
      className={`stage${narrow ? ' is-narrow' : ''}${turnable ? ' turnable' : ''}`}
      ref={wrap}
      {...(turnable
        ? {
            onPointerDown: down$,
            onPointerMove: move$,
            onPointerUp: up$,
            onPointerCancel: up$,
            onClickCapture: (e: React.MouseEvent) => {
              // A drag that turned the scene is not a click on what was under the mouse.
              if (!swallow.current) return;
              swallow.current = false;
              e.stopPropagation();
              e.preventDefault();
            },
          }
        : {})}
    >
      <svg ref={svg} role={onPick ? 'group' : 'img'} aria-label={label} preserveAspectRatio="xMidYMid meet">
        <g className="plates">
          {plates.map(({ p, level }) => {
            const z = level * LIFT;
            const ground: Pt[] = [
              [p.x, p.y],
              [p.x + p.w, p.y],
              [p.x + p.w, p.y + p.d],
              [p.x, p.y + p.d],
            ];
            const c = ground.map(([x, y]) => place(turn, x, y, z));
            const e = ground.map(([x, y]) => place(turn, x, y, z - LIFT));
            // Each side, with the way it faces: only the sides that face the camera are drawn.
            const sides = (
              [
                [0, 1, 0, -1],
                [1, 2, 1, 0],
                [2, 3, 0, 1],
                [3, 0, -1, 0],
              ] as const
            ).filter(([, , nx, ny]) => facing(turn, nx, ny));
            const edge = sides.map(([i, j]) => `M${pts([c[i], c[j], e[j], e[i]]).replace(/ /g, 'L')}Z`).join('');
            return (
              <g key={p.id} data-id={p.id} className={`plate tone-${p.tone} ${onIds(p.id)}`}>
                <path className="edge" d={edge} />
                <polygon className="face" points={pts(c)} />
                {p.label && (
                  <g transform={onGround(turn, p.x + (p.labelAt ?? 0.3), p.y + p.d - 0.28, z)}>
                    {/* Past a half turn the name would read upside down: spin it, keeping it on the same edge. */}
                    {Math.cos(angle) - Math.sin(angle) < 0 ? (
                      <text className="plate-label" transform="translate(0 -11) rotate(180)" textAnchor="end">
                        {p.label}
                      </text>
                    ) : (
                      <text className="plate-label">{p.label}</text>
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </g>

        <g className="links">
          {def.links.map((l) => {
            const d = pts(linkPoints(def, l, turn));
            return (
              <g key={l.id} data-id={l.id} className={`link ${onIds(l.id)}${busy.has(l.id) ? ' busy' : ''}`}>
                <polyline className="pipe-edge" points={d} />
                <polyline className="pipe" points={d} />
              </g>
            );
          })}
        </g>

        <g className="flows">
          {(flows ?? []).map((f, i) => {
            const { d, length } = flowPath(def, f.path, turn);
            const dur = Math.max(1.6, length / 105);
            const n = f.n ?? 1;
            const tone = f.tone ?? 'ok';
            const stop = f.stop;
            return (
              <g key={`${f.path.join()}${i}`} className={`flow flow-${tone}`}>
                <path className="trail" d={d} pathLength={100} strokeDasharray={stop ? `${stop * 100} 100` : undefined} />
                {Array.from({ length: n }, (_, k) => (
                  <g key={k} className="packet">
                    <circle r={6} />
                    <circle className="core" r={2.4} />
                    <animateMotion
                      dur={`${dur}s`}
                      begin={`${(-dur * k) / n}s`}
                      repeatCount="indefinite"
                      path={d}
                      calcMode="linear"
                      {...(stop ? { keyPoints: `0;${stop};${stop}`, keyTimes: '0;0.7;1' } : {})}
                    />
                    <animate
                      attributeName="opacity"
                      dur={`${dur}s`}
                      begin={`${(-dur * k) / n}s`}
                      repeatCount="indefinite"
                      values={stop ? '0;1;1;1;0' : '0;1;1;0'}
                      keyTimes={stop ? '0;0.05;0.7;0.9;1' : '0;0.05;0.95;1'}
                    />
                  </g>
                ))}
              </g>
            );
          })}
        </g>

        <g className="nodes">
          {nodes.map((n, i) => {
            const [x, y] = place(turn, n.x, n.y, heightAt(def, n.x, n.y));
            const isDown = down?.includes(n.id);
            const name = pickLabel?.(n.id);
            const pick = onPick && name && visible.has(n.id) ? () => onPick(n.id) : undefined;
            return (
              <g key={n.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <g
                  data-id={n.id}
                  className={`node cat-${n.cat} ${onIds(n.id)}${dim(n.id)}${isDown ? ' down' : ''}${pick ? ' pick' : ''}`}
                  style={{ transitionDelay: `${(i % 6) * 45}ms` }}
                  {...(pick
                    ? {
                        role: pickRole,
                        ...(pickRole === 'button' ? { 'aria-pressed': !!isDown } : {}),
                        tabIndex: 0,
                        'aria-label': name,
                        onClick: pick,
                        onKeyDown: (e: React.KeyboardEvent) => {
                          if (e.key !== 'Enter' && (e.key !== ' ' || pickRole !== 'button')) return;
                          e.preventDefault();
                          pick();
                        },
                      }
                    : {})}
                >
                  <Shape node={n} />
                </g>
              </g>
            );
          })}
        </g>

        <g className="signs">
          {/* Lines from a note down to its node come first, so that they pass behind the names. */}
          {nodes.map((n) => {
            const lift = nudge[`note-${n.id}`] ?? 0;
            if (lift >= 0 || !notes?.[n.id] || !visible.has(n.id)) return null;
            const [x, y] = noteAnchor(def, n, turn);
            return <line key={n.id} className="stem" x1={x} x2={x} y1={y + lift} y2={y} />;
          })}
          {nodes.map((n) => {
            if (!n.label || !signs) return null;
            const [x, y] = signAnchor(def, n, turn);
            const w = signWidth(n.label);
            const isDown = down?.includes(n.id);
            return (
              <g key={n.id} transform={`translate(${x.toFixed(1)} ${(y + (nudge[n.id] ?? 0)).toFixed(1)})`}>
                <g data-sign={n.id} className={`sign cat-${n.cat} ${onIds(n.id)}${dim(n.id)}${isDown ? ' down' : ''}`}>
                  <rect className="sign-bg" x={-w / 2} y={0} width={w} height={21} />
                  <rect className="sign-bar" x={-w / 2} y={0} width={4} height={21} />
                  <text x={2} y={14.6} textAnchor="middle">
                    {n.label}
                  </text>
                </g>
              </g>
            );
          })}
          {nodes.map((n) => {
            const text = notes?.[n.id];
            if (!text || !visible.has(n.id)) return null;
            const [x, y] = noteAnchor(def, n, turn);
            const w = signWidth(text);
            const bad = down?.includes(n.id);
            const lift = nudge[`note-${n.id}`] ?? 0;
            return (
              <g key={`note-${n.id}`} transform={`translate(${x.toFixed(1)} ${(y + lift).toFixed(1)})`}>
                <g data-sign={`note-${n.id}`} className={`note${bad ? ' bad' : ''}`}>
                  <path d={`M${-w / 2} -24h${w}v22h${-w / 2 + 5}l-5 6-5-6h${-w / 2 + 5}z`} />
                  <text x={0} y={-8.8} textAnchor="middle">
                    {text}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
      {turnable && (
        <div className="turn-tools" role="toolbar" aria-label={t('Turn the design')}>
          <button type="button" onClick={() => turnTo(angle - STEP)} title={t('Turn left')} aria-label={t('Turn left')}>
            <Icon name="turn-left" size={18} />
          </button>
          <button
            type="button"
            onClick={() => turnTo(Math.round(angle / (2 * Math.PI)) * 2 * Math.PI)}
            disabled={!angle}
            title={t('Front view')}
            aria-label={t('Front view')}
          >
            <Icon name="front" size={18} />
          </button>
          <button type="button" onClick={() => turnTo(angle + STEP)} title={t('Turn right')} aria-label={t('Turn right')}>
            <Icon name="turn-right" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
