/**
 * A deliberately simple model of a web app under load. The numbers are round so that cause and
 * effect are easy to see; they are not measurements of any real service.
 */
export interface Design {
  servers: number;
  zones: number;
  lb: boolean;
  autoscale: boolean;
  cdn: boolean;
  cache: boolean;
  standby: boolean;
}

export interface Trouble {
  server: boolean;
  zone: boolean;
  db: boolean;
}

export interface Result {
  served: number;
  dropped: number;
  /** Share of requests answered, 0–1. */
  ok: number;
  latency: number;
  /** Servers per zone that were started, and how many of those still work. */
  started: number[];
  alive: number[];
  serverLoad: number;
  dbLoad: number;
  dbUp: boolean;
  failedOver: boolean;
  cost: number;
  why: string;
  weak: string[];
}

export const SERVER_RPS = 500;
export const DB_RPS = 1600;
export const MAX_AUTO = 15;

const STATIC_SHARE = 0.6;
const EDGE_HIT = 0.85;
const CACHE_HIT = 0.6;

export function simulate(d: Design, t: Trouble, rps: number): Result {
  const autoscale = d.autoscale && d.lb;
  const edge = d.cdn ? rps * STATIC_SHARE * EDGE_HIT : 0;
  const origin = rps - edge;
  const dynamic = rps * (1 - STATIC_SHARE);

  const zonesUp = Array.from({ length: d.zones }, (_, i) => !(t.zone && i === 0));
  const spread = (count: number, zones: boolean[]) => {
    const out = zones.map(() => 0);
    const open = zones.flatMap((up, i) => (up ? [i] : []));
    if (open.length) for (let i = 0; i < count; i++) out[open[i % open.length]]++;
    return out;
  };

  const wanted = autoscale ? Math.min(MAX_AUTO, Math.max(d.servers, Math.ceil(origin / (SERVER_RPS * 0.6)))) : d.servers;
  // Auto scaling replaces what is lost, in the zones that still work.
  const started = spread(wanted, autoscale ? zonesUp : zonesUp.map(() => true));
  const alive = started.map((n, i) => (zonesUp[i] ? n : 0));
  if (t.server && !autoscale) {
    const hit = alive.findIndex((n) => n > 0);
    if (hit >= 0) alive[hit]--;
  }

  const total = alive.reduce((a, b) => a + b, 0);
  // Without a load balancer every request goes to server number one.
  const firstUp = !t.server && zonesUp[0];
  const usable = d.lb ? total : firstUp ? 1 : 0;
  const capacity = usable * SERVER_RPS;
  const reach = capacity ? Math.min(1, capacity / origin) : 0;

  const primaryUp = !t.db && zonesUp[0];
  const standbyUp = d.standby && (d.zones > 1 || zonesUp[0]);
  const dbUp = primaryUp || standbyUp;
  const cached = d.cache ? CACHE_HIT : 0;
  const dbWant = dynamic * reach * (1 - cached);
  const dbServed = dbUp ? Math.min(dbWant, DB_RPS) : 0;

  const staticOrigin = (origin - dynamic) * reach;
  const served = edge + staticOrigin + dynamic * reach * cached + dbServed;
  const ok = rps ? Math.min(1, served / rps) : 1;

  const serverLoad = capacity ? origin / capacity : usable ? 1 : 0;
  const dbLoad = dbUp ? dbWant / DB_RPS : 0;
  const slow = (u: number) => 1 / (1 - Math.min(u, 0.92));
  const originMs = 90 + 30 * slow(serverLoad) + (dynamic / origin) * (1 - cached) * 40 * slow(dbLoad);
  const latency = served ? (edge * 25 + (served - edge) * originMs) / served : 0;

  const cost =
    started.reduce((a, b) => a + b, 0) * 10 + (d.lb ? 8 : 0) + (d.cdn ? 4 + rps / 500 : 0) + (d.cache ? 8 : 0) + 25 + (d.standby ? 25 : 0);

  let why: string;
  if (!usable) why = d.lb ? 'No servers are left to answer.' : 'Every request goes to one server, and it is gone.';
  else if (!dbUp) why = 'The database is down and there is no standby to take over.';
  else if (reach < 0.999)
    why =
      !d.lb && total > 1
        ? 'Only one server gets traffic. The others are idle because nothing shares the load.'
        : 'The servers are full, so extra requests are dropped.';
  else if (dbWant > DB_RPS) why = 'The servers cope, but the database is full.';
  else if (!primaryUp) why = 'The standby database took over, so users did not notice.';
  else if (t.zone) why = 'One zone is gone, and the others carry the traffic.';
  else if (t.server) why = autoscale ? 'A server died and auto scaling replaced it.' : 'A server died and the rest carry the traffic.';
  else why = 'Everything is answered.';

  const weak: string[] = [];
  if (!d.lb) weak.push('One server takes all the traffic');
  else if (!autoscale && d.servers < 2) weak.push('There is only one server');
  if (!d.standby) weak.push('The database has no standby');
  if (d.zones < 2) weak.push('Everything sits in one zone');

  return {
    served,
    dropped: Math.max(0, rps - served),
    ok,
    latency,
    started,
    alive,
    serverLoad,
    dbLoad,
    dbUp,
    failedOver: !primaryUp && dbUp,
    cost: Math.round(cost),
    why,
    weak,
  };
}

export interface Mission {
  id: string;
  title: string;
  hint: string;
  done: (d: Design, t: Trouble, rps: number, r: Result) => boolean;
}

const fine = (r: Result) => r.ok > 0.999;

export const MISSIONS: Mission[] = [
  {
    id: 'server',
    title: 'Lose a server at 1,000 requests a second and drop nothing',
    hint: 'Something has to share the traffic, and something has to be spare.',
    done: (_d, t, rps, r) => t.server && rps >= 1000 && fine(r),
  },
  {
    id: 'zone',
    title: 'Lose a whole zone at 1,000 requests a second and drop nothing',
    hint: 'The servers and the database both need somewhere else to live.',
    done: (_d, t, rps, r) => t.zone && rps >= 1000 && fine(r),
  },
  {
    id: 'spike',
    title: 'Answer 8,000 requests a second',
    hint: 'Servers are the first limit. Look at what becomes the second one.',
    done: (_d, _t, rps, r) => rps >= 8000 && fine(r),
  },
  {
    id: 'thrift',
    title: 'Survive a lost zone at 2,000 requests a second for 110 cost units or less',
    hint: 'The cheapest request is the one your servers never see.',
    done: (_d, t, rps, r) => t.zone && rps >= 2000 && r.cost <= 110 && fine(r),
  },
];
