import { memo, type ReactNode } from 'react';
import { ICONS } from './icons';
import { iso, onLeft, onTop, pts, U } from './iso';
import type { NodeItem } from './types';

/** Everything here is drawn around the node's own origin on the ground. */

function Box({ x, y, z = 0, w, d, h, cls = '' }: { x: number; y: number; z?: number; w: number; d: number; h: number; cls?: string }) {
  const t = z + h;
  return (
    <g className={cls}>
      <polygon className="f-left" points={pts([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, t), iso(x, y + d, t)])} />
      <polygon className="f-right" points={pts([iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, t), iso(x + w, y + d, t)])} />
      <polygon className="f-top" points={pts([iso(x, y, t), iso(x + w, y, t), iso(x + w, y + d, t), iso(x, y + d, t)])} />
    </g>
  );
}

const RX = 1.2247 * U;
const RY = 0.7071 * U;

function Drum({ r, r2 = r, z, h, cls = '' }: { r: number; r2?: number; z: number; h: number; cls?: string }) {
  const y0 = -z * U;
  const y1 = -(z + h) * U;
  return (
    <g className={cls}>
      <path className="f-left" d={`M${-r2 * RX} ${y1}L${-r * RX} ${y0}A${r * RX} ${r * RY} 0 0 0 ${r * RX} ${y0}L${r2 * RX} ${y1}`} />
      <ellipse className="f-top" cx={0} cy={y1} rx={r2 * RX} ry={r2 * RY} />
    </g>
  );
}

function Glyph({ name, transform, size, cls = 'glyph' }: { name: string; transform: string; size: number; cls?: string }) {
  const k = size / 24;
  return (
    <g transform={transform}>
      <path className={cls} d={ICONS[name] ?? ICONS.cube} transform={`scale(${k}) translate(-12 -12)`} />
    </g>
  );
}

const Shadow = ({ r }: { r: number }) => <ellipse className="shadow" cx={4} cy={3} rx={r * RX * 1.12} ry={r * RY * 1.12} />;

function draw(n: NodeItem): ReactNode {
  switch (n.kind) {
    case 'server': {
      const slots = [0.4, 0.8, 1.2, 1.6];
      return (
        <>
          <Shadow r={0.75} />
          <Box x={-0.65} y={-0.55} w={1.3} d={1.1} h={1.9} />
          {slots.map((z, i) => (
            <g key={z}>
              <polygon
                className="slot"
                points={pts([iso(-0.52, 0.55, z), iso(0.52, 0.55, z), iso(0.52, 0.55, z - 0.22), iso(-0.52, 0.55, z - 0.22)])}
              />
              <circle className={`led led-${i}`} cx={iso(0.4, 0.55, z - 0.11)[0]} cy={iso(0.4, 0.55, z - 0.11)[1]} r={2} />
            </g>
          ))}
        </>
      );
    }
    case 'db':
      return (
        <>
          <Shadow r={0.75} />
          <Drum r={0.7} z={0} h={0.45} />
          <Drum r={0.7} z={0.48} h={0.45} />
          <Drum r={0.7} z={0.96} h={0.45} />
          {n.icon && <Glyph name={n.icon} transform={onTop(0, 0, 1.41)} size={26} cls="glyph dark" />}
        </>
      );
    case 'disk':
      return (
        <>
          <Shadow r={0.75} />
          <Drum r={0.7} z={0} h={0.24} />
          <Drum r={0.7} z={0.28} h={0.24} />
          <ellipse className="slot" cx={0} cy={-0.52 * U} rx={0.2 * RX} ry={0.2 * RY} />
        </>
      );
    case 'bucket':
      return (
        <>
          <Shadow r={0.6} />
          <Drum r={0.5} r2={0.78} z={0} h={1.15} />
          <ellipse className="slot" cx={0} cy={-1.15 * U} rx={0.66 * RX} ry={0.66 * RY} />
          <ellipse className="f-top" cx={-9} cy={-1.08 * U} rx={11} ry={6} />
          <ellipse className="f-top" cx={10} cy={-1.02 * U} rx={10} ry={5.5} />
        </>
      );
    case 'tile':
      return (
        <>
          <Shadow r={0.85} />
          <Box x={-0.8} y={-0.8} w={1.6} d={1.6} h={0.4} />
          <Glyph name={n.icon ?? 'lambda'} transform={onTop(0, 0, 0.4)} size={42} />
        </>
      );
    case 'block':
      return (
        <>
          <Shadow r={0.75} />
          <Box x={-0.65} y={-0.65} w={1.3} d={1.3} h={1.1} />
          <Glyph name={n.icon ?? 'cube'} transform={onLeft(0, 0.65, 0.56)} size={28} />
        </>
      );
    case 'card':
      return (
        <>
          <Shadow r={0.6} />
          <Box x={-0.7} y={-0.1} w={1.4} d={0.2} h={1.7} cls="paper" />
          <polygon className="band" points={pts([iso(-0.7, 0.1, 1.7), iso(0.7, 0.1, 1.7), iso(0.7, 0.1, 1.42), iso(-0.7, 0.1, 1.42)])} />
          <Glyph name={n.icon ?? 'doc'} transform={onLeft(0, 0.1, 0.72)} size={30} cls="glyph tint" />
        </>
      );
    case 'browser':
      return (
        <>
          <Shadow r={0.7} />
          <Box x={-0.95} y={-0.1} w={1.9} d={0.2} h={1.5} cls="paper" />
          <polygon
            className="band"
            points={pts([iso(-0.95, 0.1, 1.5), iso(0.95, 0.1, 1.5), iso(0.95, 0.1, 1.22), iso(-0.95, 0.1, 1.22)])}
          />
          {[-0.78, -0.6, -0.42].map((x) => (
            <circle key={x} className="dot" cx={iso(x, 0.1, 1.36)[0]} cy={iso(x, 0.1, 1.36)[1]} r={2} />
          ))}
          <Glyph name={n.icon ?? 'globe'} transform={onLeft(0, 0.1, 0.6)} size={28} cls="glyph tint" />
        </>
      );
    case 'person':
      return (
        <>
          <Shadow r={0.42} />
          <Drum r={0.42} r2={0.2} z={0} h={0.95} />
          <circle className="f-top" cx={0} cy={-1.2 * U} r={0.32 * U} />
        </>
      );
    case 'queue':
      return (
        <>
          <Shadow r={1.05} />
          <Box x={-1.5} y={-0.5} w={3} d={1} h={0.28} />
          {[-1.15, -0.3, 0.55].map((x) => (
            <Box key={x} x={x} y={-0.28} z={0.28} w={0.56} d={0.56} h={0.46} cls="paper" />
          ))}
        </>
      );
    case 'gate':
      return (
        <>
          <Shadow r={0.9} />
          <Box x={-0.2} y={-0.95} w={0.4} d={0.4} h={1.2} />
          <Box x={-0.2} y={0.55} w={0.4} d={0.4} h={1.2} />
          <Box x={-0.25} y={-1.05} z={1.2} w={0.5} d={2.1} h={0.36} />
        </>
      );
    case 'globe':
      return (
        <>
          <Shadow r={0.5} />
          <Drum r={0.35} r2={0.15} z={0} h={0.35} cls="paper" />
          <g transform={`translate(0 ${-1.05 * U})`}>
            <circle className="f-left" r={0.72 * U} />
            <ellipse className="mesh" rx={0.3 * U} ry={0.72 * U} />
            <ellipse className="mesh" rx={0.72 * U} ry={0.25 * U} />
          </g>
        </>
      );
    case 'container':
      return (
        <>
          <Shadow r={0.9} />
          <Box x={-0.95} y={-0.5} w={1.9} d={1} h={1} />
          {[-0.7, -0.45, 0.45, 0.7].map((x) => (
            <line
              key={x}
              className="rib"
              x1={iso(x, 0.5, 0.12)[0]}
              y1={iso(x, 0.5, 0.12)[1]}
              x2={iso(x, 0.5, 0.88)[0]}
              y2={iso(x, 0.5, 0.88)[1]}
            />
          ))}
          <Glyph name={n.icon ?? 'cube'} transform={onLeft(0, 0.5, 0.5)} size={21} />
        </>
      );
    case 'building':
      return (
        <>
          <Shadow r={1.15} />
          <Box x={-1} y={-1} w={2} d={2} h={1.7} />
          {[0.35, 0.8, 1.25].map((z) =>
            [-0.75, -0.25, 0.25].map((x) => (
              <polygon
                key={`${x}${z}`}
                className="slot"
                points={pts([iso(x, 1, z), iso(x + 0.36, 1, z), iso(x + 0.36, 1, z + 0.24), iso(x, 1, z + 0.24)])}
              />
            )),
          )}
          <Box x={-0.6} y={-0.6} z={1.7} w={0.6} d={0.6} h={0.2} cls="paper" />
        </>
      );
  }
}

export const Shape = memo(function Shape({ node }: { node: NodeItem }) {
  return <>{draw(node)}</>;
});
