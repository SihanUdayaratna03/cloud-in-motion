import { memo, type ReactNode } from 'react';
import { ICONS } from './icons';
import { iso, onLeft, onRight, onTop, pts, U, type Pt } from './iso';
import type { NodeItem } from './types';

/**
 * The objects in the pictures. Each is drawn around its own origin on the ground.
 * The colour comes from the category. Light falls from the upper left: every wall gets a gradient over
 * its flat colour, and the edges that face the reader catch a thin highlight.
 */

/** The gradients that all objects share. Put this on the page once. */
export const ShapeDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <linearGradient id="g-top" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="g-left" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#0b1624" stopOpacity="0.16" />
      </linearGradient>
      <linearGradient id="g-right" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.07" />
        <stop offset="1" stopColor="#0b1624" stopOpacity="0.24" />
      </linearGradient>
      <linearGradient id="g-round" x1="0" x2="1">
        <stop offset="0" stopColor="#0b1624" stopOpacity="0.1" />
        <stop offset="0.28" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#0b1624" stopOpacity="0.36" />
      </linearGradient>
      <radialGradient id="g-ball" cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#0b1624" stopOpacity="0.42" />
      </radialGradient>
      <radialGradient id="g-shadow">
        <stop offset="0.45" stopColor="#0b1624" stopOpacity="1" />
        <stop offset="1" stopColor="#0b1624" stopOpacity="0" />
      </radialGradient>
    </defs>
  </svg>
);

const line = (a: Pt, b: Pt) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });

/** A rectangle painted on a wall: the left one runs along x, the right one along y. */
const onWallL = (y: number, x0: number, x1: number, z0: number, z1: number) =>
  pts([iso(x0, y, z1), iso(x1, y, z1), iso(x1, y, z0), iso(x0, y, z0)]);
const onWallR = (x: number, y0: number, y1: number, z0: number, z1: number) =>
  pts([iso(x, y0, z1), iso(x, y1, z1), iso(x, y1, z0), iso(x, y0, z0)]);

interface BoxProps {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  cls?: string;
}

function Box({ x, y, z = 0, w, d, h, cls = '' }: BoxProps) {
  const t = z + h;
  const left = pts([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, t), iso(x, y + d, t)]);
  const right = pts([iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, t), iso(x + w, y + d, t)]);
  const top = pts([iso(x, y, t), iso(x + w, y, t), iso(x + w, y + d, t), iso(x, y + d, t)]);
  return (
    <g className={cls}>
      <polygon className="f-left" points={left} />
      <polygon className="f-right" points={right} />
      <polygon className="f-top" points={top} />
      <polygon fill="url(#g-left)" points={left} />
      <polygon fill="url(#g-right)" points={right} />
      <polygon fill="url(#g-top)" points={top} />
      <polyline className="shine" points={pts([iso(x, y + d, t), iso(x + w, y + d, t), iso(x + w, y, t)])} />
      <line className="shine soft" {...line(iso(x + w, y + d, t), iso(x + w, y + d, z))} />
    </g>
  );
}

const RX = 1.2247 * U;
const RY = 0.7071 * U;

/** The half of an ellipse that faces the reader, from left to right. */
const front = (r: number, y: number) => `M${-r * RX} ${y}A${r * RX} ${r * RY} 0 0 0 ${r * RX} ${y}`;

function Drum({ r, r2 = r, z, h, cls = '', open }: { r: number; r2?: number; z: number; h: number; cls?: string; open?: boolean }) {
  const y0 = -z * U;
  const y1 = -(z + h) * U;
  // An open drum ends at its front rim, so that whatever is inside stays in sight.
  const rim = open ? `A${r2 * RX} ${r2 * RY} 0 0 1 ${-r2 * RX} ${y1}` : '';
  const wall = `M${-r2 * RX} ${y1}L${-r * RX} ${y0}A${r * RX} ${r * RY} 0 0 0 ${r * RX} ${y0}L${r2 * RX} ${y1}${rim}Z`;
  return (
    <g className={cls}>
      <path className="f-left" d={wall} />
      <path fill="url(#g-round)" d={wall} />
      {!open && (
        <>
          <ellipse className="f-top" cx={0} cy={y1} rx={r2 * RX} ry={r2 * RY} />
          <ellipse fill="url(#g-top)" cx={0} cy={y1} rx={r2 * RX} ry={r2 * RY} />
        </>
      )}
      <path className="shine" d={front(r2, y1)} />
    </g>
  );
}

function Glyph({ name, transform, size, cls = 'glyph' }: { name: string; transform: string; size: number; cls?: string }) {
  return (
    <g transform={transform}>
      <path className={cls} d={ICONS[name] ?? ICONS.cube} transform={`scale(${size / 24}) translate(-12 -12)`} />
    </g>
  );
}

const Shadow = ({ r }: { r: number }) => (
  <ellipse className="shadow" fill="url(#g-shadow)" cx={5} cy={4} rx={r * RX * 1.3} ry={r * RY * 1.3} />
);

/** A stand with an upright panel: the body of a sign and of a browser window. */
function Panel({ w, h, band, children }: { w: number; h: number; band: number; children: ReactNode }) {
  const x = w / 2;
  const y = 0.1;
  return (
    <>
      <Box x={-x * 0.62} y={-0.32} w={x * 1.24} d={0.64} h={0.1} />
      <Box x={-x} y={-0.1} z={0.1} w={w} d={0.2} h={h} cls="paper" />
      <polygon className="wash" points={onWallL(y, -x + 0.1, x - 0.1, 0.2, h + 0.1 - band - 0.08)} />
      <polygon className="band" points={onWallL(y, -x, x, h + 0.1 - band, h + 0.1)} />
      {children}
    </>
  );
}

function draw(n: NodeItem): ReactNode {
  switch (n.kind) {
    case 'server':
      return (
        <>
          <Shadow r={0.78} />
          <Box x={-0.65} y={-0.55} w={1.3} d={1.1} h={1.9} />
          <polygon className="slot" points={onWallL(0.55, -0.56, 0.56, 0.12, 1.78)} />
          {[0, 1, 2, 3].map((i) => {
            const z = 1.42 - i * 0.4;
            return (
              <g key={i}>
                <polygon className="bay" points={onWallL(0.55, -0.49, 0.49, z, z + 0.29)} />
                <line className="rib" {...line(iso(-0.38, 0.55, z + 0.145), iso(0.08, 0.55, z + 0.145))} />
                <circle className={`led led-${i}`} cx={iso(0.36, 0.55, z)[0]} cy={iso(0.36, 0.55, z + 0.145)[1]} r={2.1} />
              </g>
            );
          })}
          {[0.45, 0.6, 0.75, 0.9].map((z) => (
            <line key={z} className="vent" {...line(iso(0.65, 0.32, z), iso(0.65, -0.32, z))} />
          ))}
        </>
      );
    case 'db':
      return (
        <>
          <Shadow r={0.72} />
          {[0, 0.48, 0.96].map((z, i) => (
            <g key={z}>
              <Drum r={0.7} z={z} h={0.42} />
              <circle className={`led led-${i}`} cx={14} cy={-(z + 0.2) * U + 0.66 * RY} r={2} />
            </g>
          ))}
          <ellipse className="ring" cx={0} cy={-1.38 * U} rx={0.54 * RX} ry={0.54 * RY} />
          {n.icon && <Glyph name={n.icon} transform={onTop(0, 0, 1.38)} size={27} cls="glyph dark" />}
        </>
      );
    case 'disk':
      return (
        <>
          <Shadow r={0.85} />
          <Box x={-0.72} y={-0.72} w={1.44} d={1.44} h={0.36} />
          <ellipse className="platter" cx={0} cy={-0.37 * U} rx={0.52 * RX} ry={0.52 * RY} />
          <ellipse fill="url(#g-round)" cx={0} cy={-0.37 * U} rx={0.52 * RX} ry={0.52 * RY} />
          <ellipse className="slot" cx={0} cy={-0.37 * U} rx={0.15 * RX} ry={0.15 * RY} />
          <polyline className="arm" points={pts([iso(0.56, 0.56, 0.37), iso(0.5, 0.05, 0.37), iso(0.18, -0.02, 0.37)])} />
          <circle className="led led-0" cx={iso(0.52, 0.72, 0.18)[0]} cy={iso(0.52, 0.72, 0.18)[1]} r={2} />
        </>
      );
    case 'bucket':
      return (
        <>
          <Shadow r={0.62} />
          <ellipse className="f-right" cx={0} cy={-1.15 * U} rx={0.78 * RX} ry={0.78 * RY} />
          <Box x={-0.5} y={-0.28} z={0.85} w={0.42} d={0.42} h={0.5} cls="paper" />
          <Box x={0.02} y={-0.42} z={0.8} w={0.42} d={0.42} h={0.45} />
          <Box x={-0.2} y={0.12} z={0.75} w={0.4} d={0.4} h={0.42} cls="paper" />
          <Drum r={0.5} r2={0.78} z={0} h={1.15} open />
          <path
            className="arm"
            d={`M${-0.7 * RX} ${-0.98 * U}C${-0.62 * RX} ${0.12 * U} ${0.62 * RX} ${0.12 * U} ${0.7 * RX} ${-0.98 * U}`}
          />
        </>
      );
    case 'tile':
      return (
        <>
          <Shadow r={0.95} />
          <Box x={-0.86} y={-0.86} w={1.72} d={1.72} h={0.12} cls="deep" />
          <Box x={-0.76} y={-0.76} z={0.12} w={1.52} d={1.52} h={0.3} />
          <Glyph name={n.icon ?? 'lambda'} transform={onTop(0, 0, 0.42)} size={40} />
        </>
      );
    case 'block':
      return (
        <>
          <Shadow r={0.8} />
          <Box x={-0.66} y={-0.66} w={1.32} d={1.32} h={1.14} />
          <polygon
            className="ring"
            points={pts([iso(-0.48, -0.48, 1.14), iso(0.48, -0.48, 1.14), iso(0.48, 0.48, 1.14), iso(-0.48, 0.48, 1.14)])}
          />
          <Glyph name={n.icon ?? 'cube'} transform={onLeft(0, 0.66, 0.57)} size={33} />
          {[0.3, 0.42, 0.54].map((z) => (
            <line key={z} className="vent" {...line(iso(0.66, 0.36, z), iso(0.66, -0.36, z))} />
          ))}
        </>
      );
    case 'card':
      return (
        <>
          <Shadow r={0.62} />
          <Panel w={1.56} h={1.62} band={0.24}>
            <Glyph name={n.icon ?? 'doc'} transform={onLeft(0, 0.1, 0.8)} size={37} cls="glyph tint" />
          </Panel>
        </>
      );
    case 'browser':
      return (
        <>
          <Shadow r={0.72} />
          <Panel w={1.96} h={1.5} band={0.27}>
            {[-0.84, -0.69, -0.54].map((x) => (
              <circle key={x} className="dot" cx={iso(x, 0.1, 1.465)[0]} cy={iso(x, 0.1, 1.465)[1]} r={1.9} />
            ))}
            <polygon className="pill" points={onWallL(0.1, -0.34, 0.86, 1.4, 1.53)} />
            <Glyph name={n.icon ?? 'globe'} transform={onLeft(-0.36, 0.1, 0.73)} size={31} cls="glyph tint" />
            {[
              [0.98, 0.78],
              [0.76, 0.62],
              [0.54, 0.7],
            ].map(([z, x]) => (
              <line key={z} className="text-line" {...line(iso(0.2, 0.1, z), iso(x, 0.1, z))} />
            ))}
          </Panel>
        </>
      );
    case 'person': {
      const body = 'M-15.500 0C-16.500-21-11-34 0-34S16.500-21 15.500 0A15.500 8.500 0 0 1-15.500 0Z';
      return (
        <>
          <Shadow r={0.44} />
          <path className="f-left" d={body} />
          <path fill="url(#g-round)" d={body} />
          <circle className="f-top" cx={0} cy={-43.5} r={10.5} />
          <circle fill="url(#g-ball)" cx={0} cy={-43.5} r={10.5} />
        </>
      );
    }
    case 'queue':
      return (
        <>
          <Shadow r={1.2} />
          <Box x={-1.5} y={-0.5} w={3} d={1} h={0.3} />
          <polygon
            className="slot"
            points={pts([iso(-1.42, -0.36, 0.3), iso(1.42, -0.36, 0.3), iso(1.42, 0.36, 0.3), iso(-1.42, 0.36, 0.3)])}
          />
          {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x) => (
            <g key={x} transform={onLeft(x, 0.5, 0.15)}>
              <circle className="roller" r={3} />
            </g>
          ))}
          {[-1.18, -0.29, 0.6].map((x) => (
            <g key={x}>
              <Box x={x} y={-0.29} z={0.32} w={0.58} d={0.58} h={0.5} cls="paper" />
              <polygon className="band" points={onWallL(0.29, x + 0.22, x + 0.36, 0.32, 0.82)} />
              <polygon
                className="band lit"
                points={pts([iso(x + 0.22, -0.29, 0.82), iso(x + 0.36, -0.29, 0.82), iso(x + 0.36, 0.29, 0.82), iso(x + 0.22, 0.29, 0.82)])}
              />
            </g>
          ))}
        </>
      );
    case 'gate':
      return (
        <>
          <Shadow r={0.95} />
          <Box x={-0.22} y={-1} w={0.44} d={0.42} h={1.12} />
          <polygon className="scan" points={onWallR(0, -0.58, 0.58, 0, 1.12)} />
          <Box x={-0.22} y={0.58} w={0.44} d={0.42} h={1.12} />
          <Box x={-0.28} y={-1.08} z={1.12} w={0.56} d={2.16} h={0.5} />
          <Glyph name={n.icon ?? 'shield'} transform={onRight(0.28, 0, 1.37)} size={16} />
          {[-0.79, 0.79].map((y) => (
            <line key={y} className="rib" {...line(iso(0.22, y, 0.25), iso(0.22, y, 0.9))} />
          ))}
        </>
      );
    case 'globe':
      return (
        <>
          <Shadow r={0.5} />
          <Drum r={0.36} r2={0.13} z={0} h={0.34} cls="paper" />
          <g transform={`translate(0 ${-1.05 * U})`}>
            <circle className="f-left" r={0.74 * U} />
            <ellipse className="mesh" rx={0.32 * U} ry={0.74 * U} />
            <path className="mesh" d={`M0 ${-0.74 * U}V${0.74 * U}M${-0.74 * U} 0H${0.74 * U}`} />
            <path
              className="mesh"
              d={`M${-0.62 * U} ${-0.4 * U}Q0 ${-0.16 * U} ${0.62 * U} ${-0.4 * U}M${-0.62 * U} ${0.4 * U}Q0 ${0.16 * U} ${0.62 * U} ${0.4 * U}`}
            />
            <circle fill="url(#g-ball)" r={0.74 * U} />
          </g>
        </>
      );
    case 'container':
      return (
        <>
          <Shadow r={1} />
          <Box x={-1} y={-0.52} w={2} d={1.04} h={1.06} />
          {[-0.86, -0.72, -0.58, -0.44, 0.44, 0.58, 0.72, 0.86].map((x) => (
            <line key={x} className="rib" {...line(iso(x, 0.52, 0.14), iso(x, 0.52, 0.92))} />
          ))}
          <Glyph name={n.icon ?? 'cube'} transform={onLeft(0, 0.52, 0.53)} size={24} />
          <polygon className="ring" points={onWallR(1, -0.42, -0.03, 0.12, 0.94)} />
          <polygon className="ring" points={onWallR(1, 0.03, 0.42, 0.12, 0.94)} />
          {[-0.12, 0.12].map((y) => (
            <line key={y} className="rib" {...line(iso(1, y, 0.2), iso(1, y, 0.86))} />
          ))}
        </>
      );
    case 'building':
      return (
        <>
          <Shadow r={1.25} />
          <Box x={-1} y={-1} w={2} d={2} h={1.7} />
          {[0.42, 0.84, 1.26].map((z, r) =>
            [-0.8, -0.38, 0.04, 0.46].map((a, c) => (
              <g key={`${a}${z}`}>
                <polygon className={(r * 3 + c * 2) % 5 === 1 ? 'window lit' : 'window'} points={onWallL(1, a, a + 0.32, z, z + 0.26)} />
                <polygon className={(r * 2 + c) % 5 === 3 ? 'window lit' : 'window'} points={onWallR(1, a, a + 0.32, z, z + 0.26)} />
              </g>
            )),
          )}
          <polygon className="slot" points={onWallL(1, -0.2, 0.2, 0, 0.3)} />
          <Box x={-0.7} y={-0.7} z={1.7} w={0.7} d={0.6} h={0.2} cls="paper" />
          <Box x={0.2} y={-0.6} z={1.7} w={0.4} d={0.4} h={0.14} />
        </>
      );
  }
}

export const Shape = memo(function Shape({ node }: { node: NodeItem }) {
  return <>{draw(node)}</>;
});
