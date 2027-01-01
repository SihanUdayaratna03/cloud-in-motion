import { areas } from '../clouds/notes';
import type { Scenario } from '../clouds/scenarios';
import type { Cloud, Service } from '../clouds/types';
import { link, node, plate, scene } from '../engine/scene';
import type { Flow, Kind, LinkItem, NodeItem, PlateItem, SceneDef } from '../engine/types';

/**
 * The design board: one region, drawn like the lessons. Services are placed where they run in real life:
 * at the edge, in a public or private subnet of a zone, among the services the cloud runs for you, or across
 * the whole account.
 */
export type Spot = 'edge' | 'public-a' | 'public-b' | 'private-a' | 'private-b' | 'managed' | 'account';
export interface Placed {
  name: string;
  spot: Spot;
  slot: number;
}

/** The network that holds the subnets. It is drawn as a plate, not placed. */
export const NETWORKS = new Set(['VPC', 'Virtual Network']);

const EDGE = new Set(['Route 53', 'CloudFront', 'Certificate Manager', 'Front Door', 'Azure DNS', 'Static Web Apps']);
const GATES = new Set([
  'Elastic Load Balancing',
  'NAT gateway',
  'Application Gateway',
  'Load Balancer',
  'NAT Gateway',
  'Azure Bastion',
  'Azure Firewall',
]);
const FIREWALLS = new Set(['WAF', 'Web Application Firewall']);
/** Things that run inside the network. A public subnet is allowed too, because that mistake is worth making here. */
const INSIDE = new Set([
  'EC2',
  'ECS',
  'EKS',
  'Fargate',
  'RDS',
  'Aurora',
  'ElastiCache',
  'EFS',
  'FSx',
  'EBS',
  'Redshift',
  'Virtual Machines',
  'Virtual Machine Scale Sets',
  'Kubernetes Service (AKS)',
  'Container Instances',
  'Managed Disks',
  'Azure NetApp Files',
  'SQL Managed Instance',
]);
const SQL = new Set(['RDS', 'Aurora', 'SQL Managed Instance']);

/** Where a service may go on the board, in the order a click tries them. */
export function spotsFor(s: Service): Spot[] {
  if (NETWORKS.has(s.name)) return [];
  if (EDGE.has(s.name)) return ['edge'];
  if (FIREWALLS.has(s.name)) return ['edge', 'public-a', 'public-b'];
  if (GATES.has(s.name)) return ['public-a', 'public-b'];
  if (INSIDE.has(s.name)) return ['private-a', 'private-b', 'public-a', 'public-b'];
  const area = areas.find((a) => a.name === s.area)?.id;
  if (area === 'security' && s.name !== 'Cognito') return ['account'];
  if (area === 'operate' || s.name.startsWith('VPN') || s.name === 'Transit Gateway') return ['account'];
  return ['managed'];
}

/* Grid positions, in the units of the drawing. The board is kept compact, so that it can be drawn large. */
const ZONE_Y = { a: -0.3, b: 5.1 };
const rows = (y0: number) => [y0 + 1.4, y0 + 3.5];
export const SLOTS: Record<Spot, [number, number][]> = {
  edge: [2.0, 4.0, 6.0, 8.0].map((y) => [-3.2, y]),
  'public-a': rows(ZONE_Y.a).map((y) => [1.6, y]),
  'public-b': rows(ZONE_Y.b).map((y) => [1.6, y]),
  'private-a': rows(ZONE_Y.a).flatMap((y) => [4.9, 7.3, 9.7].map((x): [number, number] => [x, y])),
  'private-b': rows(ZONE_Y.b).flatMap((y) => [4.9, 7.3, 9.7].map((x): [number, number] => [x, y])),
  managed: [0.6, 2.8, 5.0, 7.2, 9.4].flatMap((y) => [13.4, 15.6, 17.8].map((x): [number, number] => [x, y])),
  account: [5.0, 7.0, 9.0, 11.0, 13.0, 15.0, 17.0, 19.0].map((x) => [x, 13.3]),
};

export const inZone = (spot: Spot) => spot.startsWith('public') || spot.startsWith('private');

/** The first free slot, of the first spot in the list that has one. */
export function freeSlot(placed: Placed[], spots: Spot[], network: boolean): Omit<Placed, 'name'> | null {
  for (const spot of spots) {
    if (inZone(spot) && !network) continue;
    const used = new Set(placed.filter((p) => p.spot === spot).map((p) => p.slot));
    const slot = SLOTS[spot].findIndex((_, i) => !used.has(i));
    if (slot >= 0) return { spot, slot };
  }
  return null;
}

const serviceIn = (cloud: Cloud, name: string) => cloud.services.find((s) => s.name === name);
const isCompute = (s?: Service) => !!s && ['Compute', 'Containers'].includes(s.area) && !['ECR', 'Container Registry'].includes(s.name);
const isData = (s?: Service) => !!s && ['Storage', 'Databases'].includes(s.area) && !['AWS Backup', 'Azure Backup'].includes(s.name);

/** The decisions that the board answers by itself, from where things are placed. */
export function boardAnswers(s: Scenario, cloud: Cloud, placed: Placed[]) {
  const answers: Record<string, number> = {};
  for (const d of s.decisions) {
    if (!d.board) continue;
    const zonesOf = (test: (p: Placed) => boolean) => new Set(placed.filter(test).map((p) => p.spot.slice(-1)));
    let ok = false;
    if (d.board === 'app-two-zones') ok = zonesOf((p) => inZone(p.spot) && isCompute(serviceIn(cloud, p.name))).size === 2;
    if (d.board === 'db-two-zones') ok = zonesOf((p) => inZone(p.spot) && SQL.has(p.name)).size === 2;
    if (d.board === 'db-private') {
      const dbs = placed.filter((p) => SQL.has(p.name));
      ok = dbs.length > 0 && dbs.every((p) => p.spot.startsWith('private'));
    }
    const right = d.options.findIndex((o) => o.right);
    answers[d.id] = ok ? right : d.options.findIndex((o) => !o.right);
  }
  return answers;
}

/** Places a list of services the way a careful engineer would, for the model design. */
export function autoPlace(s: Scenario, cloud: Cloud, names: string[]) {
  const network = names.some((n) => NETWORKS.has(n));
  const placed: Placed[] = [];
  const both = new Set<string>();
  for (const d of s.decisions) {
    if (d.board === 'app-two-zones') names.filter((n) => isCompute(serviceIn(cloud, n)) && INSIDE.has(n)).forEach((n) => both.add(n));
    if (d.board === 'db-two-zones') names.filter((n) => SQL.has(n)).forEach((n) => both.add(n));
  }
  for (const name of names) {
    const sv = serviceIn(cloud, name);
    if (!sv || NETWORKS.has(name)) continue;
    let spots = spotsFor(sv);
    // Gates and servers go in both zones when the design spreads over two.
    const twice = both.has(name) || (GATES.has(name) && [...both].length > 0);
    if (INSIDE.has(name)) spots = ['private-a', 'private-b'];
    const first = freeSlot(placed, spots, network);
    if (first) placed.push({ name, ...first });
    if (twice && first) {
      const other = first.spot.replace(/-a$/, '-b') as Spot;
      const second = freeSlot(placed, [other], network);
      if (second) placed.push({ name, ...second });
    }
  }
  return placed;
}

const KIND: Record<string, Kind> = {
  compute: 'server',
  containers: 'container',
  storage: 'bucket',
  databases: 'db',
  messages: 'queue',
  network: 'block',
};
function kindOf(s: Service): Kind {
  if (['Lambda', 'Azure Functions', 'Static Web Apps', 'App Service', 'ECR', 'Container Registry'].includes(s.name)) return 'tile';
  if (['EBS', 'Managed Disks'].includes(s.name)) return 'disk';
  if (['CloudFront', 'Front Door', 'Route 53', 'Azure DNS'].includes(s.name)) return 'globe';
  return KIND[areas.find((a) => a.name === s.area)?.id ?? ''] ?? 'tile';
}

export interface Names {
  edge: string;
  region: string;
  zone: string;
  publicNet: string;
  privateNet: string;
  managed: string;
  account: string;
  users: string;
}

/** Draws the board: the plates, the services placed on it, the roads between them and the traffic on those roads. */
export function drawBoard(cloud: Cloud, placed: Placed[], network: boolean, names: Names, placing?: Service) {
  const net = cloud.services.find((s) => NETWORKS.has(s.name))?.name ?? 'VPC';
  const zone = (id: 'a' | 'b') => ({
    ...plate(`zone-${id}`, -0.3, ZONE_Y[id], 11.6, 5.2, `${names.zone} ${id.toUpperCase()}`, 'zone'),
    labelAt: 3.8,
  });
  const plates: PlateItem[] = [
    plate('edge', -4.6, 1.0, 2.8, 9.8, names.edge, 'plain'),
    { ...plate('region', -1.0, -1.0, 20.2, 12.5, names.region, 'land'), labelAt: 0.4 },
    ...(network ? [{ ...plate('network', -0.6, -0.6, 12.2, 11.5, net, 'net'), labelAt: 0.4 }] : []),
    zone('a'),
    zone('b'),
    ...(network
      ? (['a', 'b'] as const).flatMap((id) => [
          plate(`public-${id}`, 0, ZONE_Y[id] + 0.25, 3.2, 4.35, names.publicNet, 'public'),
          plate(`private-${id}`, 3.6, ZONE_Y[id] + 0.25, 7.4, 4.35, names.privateNet, 'private'),
        ])
      : []),
    plate('managed', 12.0, -0.6, 6.8, 10.9, names.managed, 'plain'),
    plate('account', -1.0, 12.0, 20.2, 2.6, names.account, 'plain'),
  ];

  const nodes: NodeItem[] = [node('users', 'person', -6.6, 5.0, names.users, 'neutral')];
  const ids: Record<string, string> = {};
  for (const p of placed) {
    const s = serviceIn(cloud, p.name);
    if (!s) continue;
    if (inZone(p.spot) && !network) continue;
    const [x, y] = SLOTS[p.spot][p.slot];
    const id = `${p.spot}:${p.slot}`;
    ids[id] = p.name;
    nodes.push(node(id, kindOf(s), x, y, s.name, s.cat, s.icon));
  }

  // While a service is being placed, each free place it may go shows a marker to click.
  const slots: string[] = [];
  if (placing) {
    for (const spot of spotsFor(placing)) {
      if (inZone(spot) && !network) continue;
      SLOTS[spot].forEach(([x, y], i) => {
        const id = `${spot}:${i}`;
        if (ids[id]) return;
        slots.push(id);
        nodes.push(node(`slot|${id}`, 'tile', x, y, '', 'neutral', 'map-pin'));
      });
    }
  }

  // The roads: users, then the edge, the gates, the servers and the data, as far as the design has them.
  const at = (test: (s: Service, p: Placed) => boolean) =>
    placed.filter((p) => (network || !inZone(p.spot)) && test(serviceIn(cloud, p.name)!, p)).map((p) => `${p.spot}:${p.slot}`);
  const front = at((s) => ['CloudFront', 'Front Door', 'Static Web Apps'].includes(s.name));
  const gates = at(
    (s, p) =>
      (GATES.has(s.name) && !s.name.startsWith('NAT') && s.name !== 'Azure Bastion') ||
      ['API Gateway', 'API Management'].includes(s.name) ||
      (FIREWALLS.has(s.name) && p.spot !== 'edge'),
  );
  const apps = at((s) => isCompute(s) && !['EC2 Auto Scaling', 'Static Web Apps'].includes(s.name));
  const dbs = at((s) => s.area === 'Databases');
  const stores = at((s) => isData(s) && s.area === 'Storage');
  // The copy that answers: the one in the first zone, or the only one there is.
  const primary = dbs.find((d) => d.startsWith('private-a')) ?? dbs[0];
  const links: LinkItem[] = [];
  const flows: Flow[] = [];
  const where = (id: string) =>
    id === 'users' ? null : { spot: id.split(':')[0] as Spot, xy: SLOTS[id.split(':')[0] as Spot][Number(id.split(':')[1])] };
  // Roads go round the network rather than through it: behind the region from the edge, and down the gap beside it from a zone.
  const road = (from: string, to: string) => {
    const id = `${from}>${to}`;
    const a = where(from);
    const b = where(to);
    let via: [number, number][] | undefined;
    if (!a && b && b.spot === 'managed')
      via = [
        [-6.6, -1.6],
        [b.xy[0], -1.6],
      ];
    else if (a && b && b.spot === 'managed' && a.spot === 'edge')
      via = [
        [a.xy[0], -1.6],
        [b.xy[0], -1.6],
      ];
    else if (a && b && b.spot === 'managed' && inZone(a.spot))
      via = [
        [11.6, a.xy[1]],
        [11.6, b.xy[1]],
      ];
    if (!links.some((l) => l.id === id)) links.push(link(id, from, to, via));
    return id;
  };
  const trunk: string[] = [];
  let last = 'users';
  for (const next of [front[0], gates[0]]) {
    if (!next) continue;
    trunk.push(road(last, next));
    last = next;
  }
  for (const app of apps.slice(0, 4)) {
    const path = [...trunk, road(last, app)];
    const data = primary ?? stores[0];
    if (data) path.push(road(app, data));
    flows.push({ path, n: 2, tone: 'ok' });
  }
  // A standby copy is kept up to date by the primary.
  for (const d of dbs)
    if (primary && d !== primary && inZone(d.split(':')[0] as Spot) && ids[d] === ids[primary])
      links.push(link(`${primary}>${d}`, primary, d));
  // Files such as pictures come from the edge when there is one, or from the app.
  if (stores[0] && front[0]) flows.push({ path: [trunk[0], road(front[0], stores[0])], n: 2, tone: 'data' });
  else if (stores[0] && !apps.length && trunk.length) flows.push({ path: [...trunk, road(last, stores[0])], n: 2, tone: 'ok' });
  if (!apps.length && !stores.length && trunk.length) flows.push({ path: trunk, n: 2, tone: 'ok' });

  const def: SceneDef = scene(plates, nodes, links);
  const visible = new Set([...plates.map((p) => p.id), ...nodes.map((n) => n.id), ...links.map((l) => l.id)]);
  return { def, visible, flows, slots, ids };
}
