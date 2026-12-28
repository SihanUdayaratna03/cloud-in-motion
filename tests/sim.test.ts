import { describe, expect, it } from 'vitest';
import { MISSIONS, simulate, type Design, type Trouble } from '../src/lib/sim';

const base: Design = { servers: 1, zones: 1, lb: false, autoscale: false, cdn: false, cache: false, standby: false };
const calm: Trouble = { server: false, zone: false, db: false };
const run = (d: Partial<Design>, t: Partial<Trouble>, rps: number) => simulate({ ...base, ...d }, { ...calm, ...t }, rps);
const wins = (id: string, d: Partial<Design>, t: Partial<Trouble>, rps: number) =>
  MISSIONS.find((m) => m.id === id)!.done({ ...base, ...d }, { ...calm, ...t }, rps, run(d, t, rps));

describe('the playground model', () => {
  it('serves everything when traffic is light', () => expect(run({}, {}, 300).ok).toBe(1));

  it('does not use extra servers without a load balancer', () => {
    expect(run({ servers: 4 }, {}, 2000).ok).toBeLessThan(0.3);
    expect(run({ servers: 4, lb: true }, {}, 2000).ok).toBe(1);
  });

  it('goes dark when the only server dies', () => expect(run({}, { server: true }, 300).ok).toBe(0));

  it('loses dynamic pages, not everything, when the database dies', () => {
    const r = run({}, { db: true }, 300);
    expect(r.ok).toBeCloseTo(0.6);
    expect(run({ standby: true }, { db: true }, 300).ok).toBe(1);
  });

  it('a standby in the same zone does not survive the zone', () => {
    expect(run({ standby: true, servers: 4, lb: true }, { zone: true }, 500).ok).toBe(0);
    expect(run({ standby: true, servers: 4, lb: true, zones: 2 }, { zone: true }, 500).ok).toBe(1);
  });

  it('hits the database limit once servers scale', () => {
    const r = run({ lb: true, autoscale: true, cdn: true }, {}, 8000);
    expect(r.dbLoad).toBeGreaterThan(1);
    expect(r.ok).toBeLessThan(1);
  });

  it('never reports more served than asked', () => {
    for (const rps of [100, 900, 5000, 10000])
      for (const cdn of [true, false])
        for (const cache of [true, false]) {
          const r = run({ cdn, cache, lb: true, servers: 6 }, {}, rps);
          expect(r.served).toBeLessThanOrEqual(rps + 0.001);
          expect(r.latency).toBeGreaterThan(0);
        }
  });
});

describe('missions', () => {
  it('can all be won', () => {
    expect(wins('server', { servers: 3, lb: true }, { server: true }, 1000)).toBe(true);
    expect(wins('zone', { servers: 4, lb: true, zones: 2, standby: true }, { zone: true }, 1000)).toBe(true);
    expect(wins('spike', { lb: true, autoscale: true, cdn: true, cache: true }, {}, 8000)).toBe(true);
    expect(wins('thrift', { servers: 4, lb: true, zones: 2, standby: true, cdn: true }, { zone: true }, 2000)).toBe(true);
  });
  it('are not won by the starting design', () => {
    for (const m of MISSIONS)
      expect(m.done(base, { ...calm, server: true, zone: true }, 8000, run({}, { server: true, zone: true }, 8000))).toBe(false);
  });
  it('the thrifty one needs the CDN', () => {
    expect(wins('thrift', { servers: 4, lb: true, autoscale: true, zones: 2, standby: true }, { zone: true }, 2000)).toBe(false);
  });
});
