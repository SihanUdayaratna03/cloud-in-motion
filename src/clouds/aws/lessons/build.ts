import { link, node, plate, scene } from '../../../engine/scene';
import type { Lesson } from '../../../engine/types';

const compute = 'Servers and storage';
const data = 'Databases';

export const build: Lesson[] = [
  {
    slug: 'ec2',
    title: 'EC2: a server you rent',
    group: compute,
    blurb: 'Images, instance types, disks, and the difference between stop and terminate.',
    learn: ['What goes into launching a server', 'Where its data lives', 'Which way of paying fits'],
    scene: scene(
      [plate('sub', 0, -1.4, 15.5, 12.9, 'Public subnet', 'public')],
      [
        node('ami', 'card', -5.6, 0.5, 'Image (AMI)', 'compute', 'copy'),
        node('type', 'card', -5.6, 5.4, 'Instance type', 'compute', 'chip'),
        node('ec2', 'server', 6, 5.4, 'EC2 instance', 'compute'),
        node('ebs', 'disk', 11.6, 5.4, 'EBS volume', 'storage'),
        node('sg', 'card', 6, 1, 'Security group', 'security', 'shield'),
        node('you', 'browser', -5.6, 10.8, 'You', 'neutral', 'code'),
        node('snap', 'card', 11.6, 0, 'Snapshot', 'storage', 'image'),
      ],
      [
        link('a', 'ami', 'ec2', [
          [2.6, 0.5],
          [2.6, 5.4],
        ]),
        link('t', 'type', 'ec2'),
        link('e', 'ec2', 'ebs'),
        link('y', 'you', 'ec2', [[6, 10.8]]),
        link('s', 'ebs', 'snap'),
      ],
    ),
    steps: [
      {
        kind: 'Idea',
        title: 'A computer with no box',
        body: [
          '**EC2**, short for Elastic Compute Cloud, gives you a virtual server, called an **instance**. It behaves like a real computer: you choose the system, install software, and sign in to it.',
          'Physically it is a slice of a much larger machine that AWS shares safely between customers.',
        ],
        add: ['sub', 'ec2'],
      },
      {
        kind: 'How it works',
        title: 'Two choices make a server',
        body: [
          'The **AMI** is the starting disk: Amazon Linux, Ubuntu, Windows, or one you made. The **instance type** is the size: how much CPU and memory.',
          'Read a type like a label. In `t3.micro`, `t` is the family, `3` the generation and `micro` the size.',
        ],
        compare: [
          { title: 'Families', items: ['`t` small and bursty', '`m` balanced', '`c` more CPU', '`r` more memory'] },
          { title: 'Sizes', items: ['`micro`, `small`', '`large`, `xlarge`', 'Each size up is roughly double'] },
        ],
        add: ['ami', 'type'],
        focus: ['ami', 'type', 'ec2'],
        flows: [
          { path: ['a'], tone: 'data' },
          { path: ['t'], tone: 'data' },
        ],
      },
      {
        kind: 'Hands on',
        title: 'Launch it and get in',
        body: [
          'A security group must allow the way you connect. **Session Manager** opens a terminal without any open port, which is safer than leaving SSH open to the world.',
        ],
        cmd: {
          note: 'Start one small server',
          code: 'aws ec2 run-instances \\\n  --image-id ami-0abc1234 \\\n  --instance-type t3.micro \\\n  --security-group-ids sg-0abc1234',
        },
        add: ['you', 'sg'],
        drop: ['ami', 'type'],
        focus: ['you', 'ec2', 'sg'],
        flows: [{ path: ['y', '-y'] }],
        notes: { sg: 'Only what you allow' },
      },
      {
        kind: 'How it works',
        title: 'The disk is a separate thing',
        body: [
          'The server’s drive is an **EBS volume**, connected over the network inside the same zone. It keeps its data when the server stops.',
          'A **snapshot** is a backup of that volume. You can turn it into a new volume in any zone of the Region.',
        ],
        add: ['ebs', 'snap'],
        focus: ['ec2', 'ebs', 'snap'],
        flows: [
          { path: ['e', '-e'], tone: 'data' },
          { path: ['s'], tone: 'data' },
        ],
      },
      {
        kind: 'Watch out',
        title: 'Stop is not terminate',
        body: ['Both turn the server off. Only one lets you turn it on again.'],
        compare: [
          { title: 'Stop', items: ['No charge for the server', 'Disk stays, and still costs', 'The public IP usually changes on restart'] },
          {
            title: 'Terminate',
            items: ['The server is gone for good', 'Its main disk is deleted too, by default', 'No further charge for either'],
          },
        ],
        focus: ['ec2', 'ebs'],
        down: ['ec2'],
        flows: [],
        notes: { ebs: 'Still billed while stopped' },
      },
      {
        kind: 'How it works',
        title: 'Four ways to pay',
        body: ['The same server has several prices, depending on what you can promise.'],
        list: [
          '**On-Demand**: no promise, full price. Start here.',
          '**Savings Plans** or Reserved: promise one or three years for a large discount',
          '**Spot**: spare capacity, very cheap, but AWS can take it back with two minutes’ notice',
          '**Dedicated**: hardware for you alone, for licence or legal reasons',
        ],
        focus: ['ec2'],
      },
      {
        kind: 'Recap',
        title: 'Image, size, disk, door',
        body: [
          'EC2 gives the most control of any compute service, and with it the most to look after: updates, security and scaling are yours.',
        ],
        points: [
          'The AMI is what it starts with, the type is how big it is',
          'EBS keeps data when the server stops',
          'Terminate is permanent',
          'Use Spot only for work that can be interrupted',
        ],
        flows: [{ path: ['y', 'e', '-e', '-y'] }],
      },
    ],
    quiz: [
      {
        q: 'You stop an instance for a month. What do you still pay for?',
        options: ['Its EBS volume', 'Its CPU time', 'Nothing at all', 'Its security group'],
        answer: 0,
        why: 'The disk still exists and still holds your data, so storage is billed until you delete it.',
      },
      {
        q: 'Which job suits Spot instances?',
        options: [
          'Converting a batch of videos that can restart',
          'The only server behind a shop',
          'A database with no copy',
          'A live payment system on one server',
        ],
        answer: 0,
        why: 'Spot can be taken back with two minutes’ notice, so use it for work that can stop and resume.',
      },
      {
        q: 'What does an AMI contain?',
        options: [
          'The starting disk: operating system and software',
          'The amount of CPU and memory',
          'The firewall rules',
          'The monthly price',
        ],
        answer: 0,
        why: 'The AMI is the image a server starts from. The instance type decides CPU and memory.',
      },
    ],
  },
  {
    slug: 's3',
    title: 'S3: files without a server',
    group: compute,
    blurb: 'Buckets, objects, storage classes, and keeping things private.',
    learn: ['How objects and buckets work', 'How to pay less for old files', 'What keeps a bucket private'],
    scene: scene(
      [plate('reg', 0, -1, 19.5, 13.5, 'Region', 'land')],
      [
        node('app', 'browser', -6, 4, 'Your app', 'neutral', 'image'),
        node('b', 'bucket', 4, 4, 'Bucket: my-photos', 'storage'),
        node('c1', 'disk', 10.4, 0.8, 'Zone A', 'storage'),
        node('c2', 'disk', 10.4, 4.6, 'Zone B', 'storage'),
        node('c3', 'disk', 10.4, 8.4, 'Zone C', 'storage'),
        node('ia', 'bucket', 16, 1.6, 'Infrequent Access', 'storage'),
        node('gl', 'card', 16, 6.8, 'Glacier', 'storage', 'snow'),
        node('bad', 'person', -6, 10.4, 'Stranger', 'neutral'),
        node('lock', 'card', 0, 10.4, 'Block Public Access', 'security', 'lock'),
      ],
      [
        link('u', 'app', 'b'),
        link('x1', 'b', 'c1', [
          [7, 4],
          [7, 0.8],
        ]),
        link('x2', 'b', 'c2', [
          [7, 4],
          [7, 4.6],
        ]),
        link('x3', 'b', 'c3', [
          [7, 4],
          [7, 8.4],
        ]),
        link(
          'g1',
          'b',
          'ia',
          [
            [7, 4],
            [7, 1.6],
          ],
          true,
        ),
        link('g2', 'ia', 'gl', undefined, true),
        link('s1', 'bad', 'lock'),
        link('s2', 'lock', 'b', [[4, 10.4]]),
      ],
    ),
    steps: [
      {
        kind: 'Idea',
        title: 'A bucket for any file',
        body: [
          '**S3**, short for Simple Storage Service, stores files and hands them back over the web. A file is called an **object**, and objects live in a **bucket**.',
          'There is no disk to size and no server to run. A bucket never fills up, and a single object can be as large as 50 TB.',
        ],
        plain:
          'It is a cloakroom, not a hard drive. You hand something over, get a label for it, and use the label to get the whole thing back.',
        add: ['app', 'b'],
        flows: [{ path: ['u'], n: 2 }],
      },
      {
        kind: 'How it works',
        title: 'Names, not folders',
        body: [
          'Each object has a **key**, such as `2026/colombo/beach.jpg`. The slashes look like folders, but the key is really one long name.',
          'You replace a whole object at a time. You cannot open it and change one line, which is why databases do not run on S3.',
        ],
        cmd: {
          note: 'Upload a file, then list what is there',
          code: 'aws s3 cp beach.jpg s3://my-photos/2026/colombo/\naws s3 ls s3://my-photos/2026/colombo/',
        },
        flows: [{ path: ['u', '-u'], tone: 'data' }],
        notes: { b: '2026/colombo/beach.jpg' },
      },
      {
        kind: 'How it works',
        title: 'Why files do not get lost',
        body: [
          'S3 Standard keeps your object across **at least three Availability Zones** before it says “saved”. It is designed for 99.999999999% durability, known as eleven nines.',
          'That protects you from broken disks, not from yourself. Turn on **versioning** so that a deleted or overwritten file can be brought back.',
        ],
        add: ['reg', 'c1', 'c2', 'c3'],
        focus: ['b', 'c1', 'c2', 'c3'],
        flows: [
          { path: ['x1'], tone: 'data' },
          { path: ['x2'], tone: 'data' },
          { path: ['x3'], tone: 'data' },
        ],
      },
      {
        kind: 'How it works',
        title: 'Cheaper shelves for old files',
        body: [
          'New photos are opened every day, old ones almost never. **Storage classes** charge less for keeping a file and more for reading it.',
          'A **lifecycle rule** moves objects for you, for example to Infrequent Access after 30 days and to Glacier after 90. If you cannot predict it, **Intelligent-Tiering** watches and moves them itself.',
        ],
        add: ['ia', 'gl', 'g1', 'g2'],
        drop: ['c1', 'c2', 'c3'],
        focus: ['b', 'ia', 'gl'],
        flows: [{ path: ['g1', 'g2'], tone: 'data' }],
        notes: { gl: 'Cheapest to keep' },
      },
      {
        kind: 'Watch out',
        title: 'Private unless you say otherwise',
        body: [
          'New buckets are private and **Block Public Access** is on. Many famous data leaks came from somebody switching it off to fix an error.',
          'To share one file, create a **presigned URL**: a link that works for a limited time. To publish a website, put CloudFront in front and keep the bucket private.',
        ],
        add: ['bad', 'lock'],
        drop: ['ia', 'gl', 'g1', 'g2'],
        focus: ['bad', 'lock', 'b', 'app'],
        flows: [{ path: ['s1', 's2'], tone: 'bad', stop: 0.42 }, { path: ['u', '-u'] }],
        notes: { lock: 'Leave this on' },
      },
      {
        kind: 'Recap',
        title: 'Store it, name it, forget the disk',
        body: ['S3 is one of the oldest AWS services, and most systems use it somewhere.'],
        points: [
          'Objects live in buckets and are found by key',
          'Standard keeps copies in at least three zones',
          'Lifecycle rules move old files to cheaper classes',
          'Keep Block Public Access on and share with presigned URLs',
        ],
        add: ['c1', 'c2', 'c3'],
        flows: [{ path: ['u', 'x2'], n: 2 }],
      },
    ],
    quiz: [
      {
        q: 'You need to send one private file to a client for a day. What fits best?',
        options: ['A presigned URL that expires', 'Making the bucket public', 'Sharing your access key', 'Emailing the root password'],
        answer: 0,
        why: 'A presigned URL gives access to one object for a limited time and changes nothing else.',
      },
      {
        q: 'What can S3 not do?',
        options: ['Edit a few bytes in the middle of an object', 'Store a video', 'Keep old versions of a file', 'Serve a file over HTTPS'],
        answer: 0,
        why: 'S3 replaces whole objects. For small changes in place, use a disk or a database.',
      },
      {
        q: 'How do you move logs to Glacier after 90 days without doing it by hand?',
        options: ['A lifecycle rule', 'A bigger bucket', 'A security group', 'A snapshot'],
        answer: 0,
        why: 'Lifecycle rules change the storage class, or delete objects, once they reach a certain age.',
      },
    ],
  },
  {
    slug: 'scaling',
    title: 'Load balancing and Auto Scaling',
    group: compute,
    blurb: 'How one address can hide ten servers, and how that number changes itself.',
    learn: ['What a load balancer checks', 'How Auto Scaling decides', 'Why servers should forget'],
    scene: scene(
      [plate('za', 4.5, -2, 9.5, 6, 'Zone A', 'zone'), plate('zb', 4.5, 5.4, 9.5, 6, 'Zone B', 'zone')],
      [
        node('u', 'person', -7.5, 4.6, 'Users', 'neutral'),
        node('lb', 'block', -1, 4.6, 'Load balancer', 'network', 'fork'),
        node('s1', 'server', 7, 0.4, 'Server 1', 'compute'),
        node('s2', 'server', 7, 7.8, 'Server 2', 'compute'),
        node('s3', 'server', 11.4, 0.4, 'Server 3', 'compute'),
        node('s4', 'server', 11.4, 7.8, 'Server 4', 'compute'),
        node('asg', 'card', 0.6, 11.8, 'Auto Scaling group', 'compute', 'scale'),
        node('cw', 'card', 0.6, -3.6, 'CloudWatch', 'ops', 'chart'),
        node('ses', 'db', 18.4, 4.6, 'Shared sessions', 'database'),
      ],
      [
        link('a', 'u', 'lb'),
        link('b1', 'lb', 's1', [
          [3, 4.6],
          [3, 0.4],
        ]),
        link('b2', 'lb', 's2', [
          [3, 4.6],
          [3, 7.8],
        ]),
        link('b3', 's1', 's3'),
        link('b4', 's2', 's4'),
        link('c', 'cw', 'lb', [[-1, -3.6]]),
        link('d1', 's3', 'ses', [
          [15.6, 0.4],
          [15.6, 4.6],
        ]),
        link('d2', 's4', 'ses', [
          [15.6, 7.8],
          [15.6, 4.6],
        ]),
      ],
    ),
    steps: [
      {
        kind: 'Idea',
        title: 'Share the work',
        body: [
          'One server has a limit, and it is a single thing that can break. So run several and put a **load balancer** in front.',
          'Users see one address. The balancer hands each request to one of the servers behind it.',
        ],
        plain: 'It is the person at the front of a bank queue who points you to a free counter.',
        add: ['u', 'lb', 's1', 's2', 'za', 'zb'],
        flows: [
          { path: ['a', 'b1'], n: 2 },
          { path: ['a', 'b2'], n: 2 },
        ],
      },
      {
        kind: 'How it works',
        title: 'Health checks',
        body: [
          'Every few seconds the balancer asks each server a small question, such as `GET /health`. A server that stops answering stops getting traffic.',
          'Keep the servers in **two zones**, or the balancer has nowhere to turn when a zone fails.',
        ],
        focus: ['lb', 's1', 's2'],
        down: ['s1'],
        flows: [
          { path: ['b1'], tone: 'bad', stop: 0.7 },
          { path: ['a', 'b2'], n: 3 },
        ],
        notes: { s1: 'No answer', s2: 'Healthy' },
      },
      {
        kind: 'How it works',
        title: 'Let the number change itself',
        body: [
          'An **Auto Scaling group** keeps a number of servers alive. You give it a minimum, a maximum and a goal, such as “keep average CPU near 50%”.',
          'Busy: it adds servers. Quiet: it removes them. One dies: it starts a replacement. It creates each one from a **launch template**, so they are all alike.',
        ],
        add: ['cw', 'asg', 's3', 's4'],
        focus: ['cw', 'asg', 's3', 's4'],
        flows: [
          { path: ['a', 'b1', 'b3'], n: 2 },
          { path: ['a', 'b2', 'b4'], n: 2 },
        ],
        notes: { cw: 'CPU 78%', asg: 'Min 2, max 10' },
      },
      {
        kind: 'Watch out',
        title: 'Servers must be forgettable',
        body: [
          'If a shopping cart lives in Server 1’s memory, it disappears when Server 1 is removed. Keep nothing important on the server itself.',
          'Put sessions and data in a shared place, such as a database or cache, and files in S3. Then any server can answer any user. This is called being **stateless**.',
        ],
        add: ['ses'],
        drop: ['cw', 'asg'],
        focus: ['s3', 's4', 'ses'],
        flows: [
          { path: ['d1', '-d1'], tone: 'data' },
          { path: ['d2', '-d2'], tone: 'data' },
        ],
      },
      {
        kind: 'Hands on',
        title: 'Which balancer?',
        body: ['Two types cover most needs.'],
        compare: [
          {
            title: 'Application (ALB)',
            items: ['Understands HTTP', 'Can send `/api` and `/images` to different places', 'The default for websites'],
          },
          {
            title: 'Network (NLB)',
            items: ['Works with raw TCP and UDP', 'Extreme speed, fixed addresses', 'Games, devices, very high traffic'],
          },
        ],
        drop: ['ses'],
        focus: ['lb', 'u'],
        flows: [{ path: ['a', 'b1'] }, { path: ['a', 'b2'] }],
        notes: { lb: 'ALB for a website' },
      },
      {
        kind: 'Recap',
        title: 'Many, alike, replaceable',
        body: ['This pattern is the backbone of most busy websites. You can push it to its limits in the playground.'],
        points: [
          'The balancer only uses servers that pass their health check',
          'Auto Scaling adds, removes and replaces',
          'Use at least two zones',
          'Keep state off the servers',
        ],
        flows: [
          { path: ['a', 'b1', 'b3'], n: 2 },
          { path: ['a', 'b2', 'b4'], n: 2 },
        ],
      },
    ],
    quiz: [
      {
        q: 'A server behind a load balancer stops answering health checks. What does the balancer do?',
        options: ['Stops sending it traffic', 'Restarts its operating system', 'Sends it more traffic', 'Shuts down the other servers'],
        answer: 0,
        why: 'The balancer only routes around the failure. Replacing the server is Auto Scaling’s job.',
      },
      {
        q: 'Users lose their cart whenever servers scale in. What is wrong?',
        options: ['The cart is stored on the server', 'The balancer is too slow', 'There are too many zones', 'The AMI is too old'],
        answer: 0,
        why: 'Move session data to a shared store so that any server can be removed safely.',
      },
      {
        q: 'You want `/api` and `/shop` to go to different groups of servers. Which balancer?',
        options: ['Application Load Balancer', 'Network Load Balancer', 'NAT gateway', 'Internet gateway'],
        answer: 0,
        why: 'An ALB reads the HTTP request, so it can choose by path. An NLB does not look that deep.',
      },
    ],
  },
  {
    slug: 'rds',
    title: 'RDS: a managed SQL database',
    group: data,
    blurb: 'Tables and SQL, with the patching, backups and failover handled.',
    learn: ['What “managed” takes off your hands', 'Multi-AZ against read replicas', 'How to recover from a mistake'],
    scene: scene(
      [plate('za', 3.6, -2, 8, 7, 'Zone A, private subnet', 'private'), plate('zb', 3.6, 6.6, 8, 6.4, 'Zone B, private subnet', 'private')],
      [
        node('app', 'server', -3.5, 1.2, 'App server', 'compute'),
        node('pri', 'db', 7.6, 1.2, 'Primary', 'database'),
        node('sby', 'db', 7.6, 9.4, 'Standby', 'database'),
        node('rep', 'db', 15.6, 1.2, 'Read replica', 'database'),
        node('rpt', 'browser', 15.6, -4.4, 'Reports', 'neutral', 'chart'),
        node('bak', 'bucket', 15.6, 6.8, 'Backups', 'storage'),
      ],
      [
        link('q', 'app', 'pri'),
        link('sync', 'pri', 'sby'),
        link('fo', 'app', 'sby', [[-3.5, 9.4]], true),
        link('ar', 'pri', 'rep'),
        link('rr', 'rpt', 'rep'),
        link(
          'bk',
          'pri',
          'bak',
          [
            [12.6, 1.2],
            [12.6, 6.8],
          ],
          true,
        ),
      ],
    ),
    steps: [
      {
        kind: 'Idea',
        title: 'Tables, without the night shift',
        body: [
          'A **relational database** keeps data in tables and answers questions in SQL. You could install one on EC2, but then you also patch it, back it up and wake up when it fails.',
          '**RDS**, the Relational Database Service, runs it for you. Choose PostgreSQL, MySQL, MariaDB, Oracle, SQL Server or Db2.',
        ],
        compare: [
          { title: 'RDS does', items: ['Patches and backups', 'Failover', 'Growing the disk'] },
          { title: 'You do', items: ['Tables and queries', 'Size and settings', 'Who can connect'] },
        ],
        add: ['app', 'za', 'pri'],
        flows: [{ path: ['q', '-q'] }],
      },
      {
        kind: 'How it works',
        title: 'Multi-AZ: a twin that waits',
        body: [
          'Turn on **Multi-AZ** and RDS keeps a standby in another zone. Every write is saved in both places before your app hears “done”.',
          'In this basic setup you cannot read from the standby. Its only job is to be ready.',
        ],
        add: ['zb', 'sby'],
        focus: ['pri', 'sby'],
        flows: [{ path: ['q'] }, { path: ['sync'], tone: 'data' }],
        notes: { sby: 'Always up to date' },
      },
      {
        kind: 'How it works',
        title: 'When the primary fails',
        body: [
          'RDS promotes the standby and points the **same database address** at it. That usually takes a minute or two.',
          'Your app must reconnect, but nobody edits any settings. This is why you connect by name and never by IP address.',
        ],
        add: ['fo'],
        drop: ['sync'],
        focus: ['app', 'sby', 'pri'],
        down: ['pri'],
        flows: [{ path: ['fo', '-fo'], n: 2 }],
        notes: { sby: 'Now the primary' },
      },
      {
        kind: 'How it works',
        title: 'Read replicas: more hands for reading',
        body: [
          'Most apps read far more than they write. A **read replica** is a copy you can query, so heavy reports stop slowing down the shop.',
          'Copies arrive a moment late, so a replica can be slightly behind. Never use it to check a balance you just changed.',
        ],
        add: ['rep', 'rpt', 'sync'],
        drop: ['fo'],
        focus: ['pri', 'rep', 'rpt'],
        flows: [{ path: ['ar'], tone: 'data' }, { path: ['rr', '-rr'] }],
        notes: { rep: 'A moment behind' },
      },
      {
        kind: 'Watch out',
        title: 'A standby copies mistakes too',
        body: [
          'Run `DELETE` without a `WHERE` and the standby deletes everything as well, instantly. Only a **backup** can save you.',
          'Automated backups let you create a new database as it was at any second within the days you keep, up to 35.',
        ],
        add: ['bak', 'bk'],
        drop: ['rep', 'rpt'],
        focus: ['pri', 'sby', 'bak'],
        flows: [{ path: ['bk'], tone: 'data' }],
        notes: { bak: 'Any second, up to 35 days' },
      },
      {
        kind: 'Recap',
        title: 'Three copies, three jobs',
        body: [
          'When you outgrow plain RDS, **Aurora** is AWS’s own MySQL and PostgreSQL compatible engine, with storage spread over three zones.',
        ],
        points: [
          'Multi-AZ is for staying up',
          'Read replicas are for reading faster',
          'Backups are for undoing mistakes',
          'Keep the database in a private subnet',
        ],
        add: ['rep'],
        flows: [{ path: ['q'] }, { path: ['sync'], tone: 'data' }, { path: ['ar'], tone: 'data' }],
      },
    ],
    quiz: [
      {
        q: 'Reports are slowing down your busy database. What helps most?',
        options: ['Send the reports to a read replica', 'Turn on Multi-AZ', 'Take more backups', 'Move it to a public subnet'],
        answer: 0,
        why: 'A replica takes reading work away from the primary. A basic Multi-AZ standby cannot be read.',
      },
      {
        q: 'Somebody deleted a table by mistake. What brings it back?',
        options: [
          'Restoring from a backup to just before it happened',
          'Failing over to the standby',
          'A read replica',
          'Restarting the database',
        ],
        answer: 0,
        why: 'The standby and replicas copied the deletion. Only a point-in-time restore goes back.',
      },
      {
        q: 'What does your app do after a Multi-AZ failover?',
        options: ['Reconnect to the same address', 'Switch to a new IP in its settings', 'Restore a backup', 'Wait for AWS support'],
        answer: 0,
        why: 'RDS moves the database name to the new primary, so the same address keeps working.',
      },
    ],
  },
  {
    slug: 'dynamodb',
    title: 'DynamoDB: fast lookups at any size',
    group: data,
    blurb: 'A key-value database with no server, and a different way to design tables.',
    learn: ['How keys decide where data goes', 'When to choose it over SQL', 'What a hot key does'],
    scene: scene(
      [plate('t', 3, -3, 13, 15, 'Table: Orders', 'plain')],
      [
        node('app', 'tile', -5, 4.4, 'Your app', 'compute', 'code'),
        node('key', 'block', 0, 4.4, 'Hash the key', 'database', 'key'),
        node('p1', 'db', 9.5, -0.6, 'Partition 1', 'database'),
        node('p2', 'db', 9.5, 4.4, 'Partition 2', 'database'),
        node('p3', 'db', 9.5, 9.4, 'Partition 3', 'database'),
        node('gsi', 'card', 19.6, 4.4, 'Index by status', 'database', 'search'),
      ],
      [
        link('a', 'app', 'key'),
        link('b1', 'key', 'p1', [
          [5, 4.4],
          [5, -0.6],
        ]),
        link('b2', 'key', 'p2'),
        link('b3', 'key', 'p3', [
          [5, 4.4],
          [5, 9.4],
        ]),
        link('g', 'p2', 'gsi'),
      ],
    ),
    steps: [
      {
        kind: 'Idea',
        title: 'Ask by key, get an answer',
        body: [
          '**DynamoDB** stores items and finds them by key, usually in a few milliseconds. It stays that fast with a hundred items or a hundred billion.',
          'There is no server to size or patch. You create a table and start writing.',
        ],
        plain:
          'SQL is a librarian who can answer any question if you wait. DynamoDB is a wall of numbered lockers: instant, if you know the number.',
        add: ['app', 't', 'p2'],
      },
      {
        kind: 'How it works',
        title: 'The key chooses the shelf',
        body: [
          'Every item has a **partition key**. DynamoDB runs it through a hash function, and the result says which partition holds the item. There is no searching.',
          'Add a **sort key** and items with the same partition key are kept in order, such as all orders of one customer by date.',
        ],
        add: ['key', 'p1', 'p3'],
        focus: ['app', 'key', 'p1'],
        flows: [{ path: ['a', 'b1', '-b1', '-a'] }],
        notes: { key: 'customer#42', p1: 'Found' },
      },
      {
        kind: 'Hands on',
        title: 'Query, do not scan',
        body: [
          'A **query** goes straight to one partition key. A **scan** reads the whole table and you pay for all of it. If you need another way in, add an **index** with a different key.',
        ],
        cmd: {
          note: 'All orders for one customer',
          code: 'aws dynamodb query --table-name Orders \\\n  --key-condition-expression "customer = :c" \\\n  --expression-attribute-values \'{":c":{"S":"42"}}\'',
        },
        add: ['gsi'],
        focus: ['p2', 'gsi', 'key', 'app'],
        flows: [{ path: ['a', 'b2', 'g'], tone: 'data' }],
        notes: { gsi: 'A second way in' },
      },
      {
        kind: 'Watch out',
        title: 'The hot key',
        body: [
          'If everybody uses the same key, one partition does all the work while the others sleep. Requests above its limit are refused.',
          'Pick a key with many different values that are used evenly. Customer ID is good. Today’s date is bad, because today everyone writes to today.',
        ],
        drop: ['gsi'],
        focus: ['key', 'p1', 'app'],
        flows: [{ path: ['a', 'b1'], tone: 'bad', n: 5 }],
        notes: { p1: 'Overloaded', key: 'date#today' },
      },
      {
        kind: 'Idea',
        title: 'SQL or DynamoDB?',
        body: ['Neither is better. They are good at different questions.'],
        compare: [
          { title: 'Choose RDS', items: ['You join many tables', 'Questions change often', 'Reports and totals'] },
          {
            title: 'Choose DynamoDB',
            items: ['You know the questions up front', 'Huge or sudden traffic', 'Carts, sessions, game scores'],
          },
        ],
        flows: [{ path: ['a', 'b1'] }, { path: ['a', 'b2'] }, { path: ['a', 'b3'] }],
      },
      {
        kind: 'Recap',
        title: 'Design from the question',
        body: ['With SQL you design the data first. With DynamoDB you list the questions first, then choose keys that answer them.'],
        points: [
          'The partition key decides where an item lives',
          'Query by key and avoid scans',
          'Spread traffic over many key values',
          'On-demand mode bills each request, with nothing to plan',
        ],
        flows: [{ path: ['a', 'b1'] }, { path: ['a', 'b2'] }, { path: ['a', 'b3'] }],
      },
    ],
    quiz: [
      {
        q: 'Which partition key spreads the load best for an orders table?',
        options: ['Customer ID', 'Today’s date', 'Country', 'Order status'],
        answer: 0,
        why: 'Many customers are active at once, so work spreads out. The others have few values in use at a time.',
      },
      {
        q: 'Why is a scan usually a bad sign?',
        options: ['It reads, and bills, the whole table', 'It deletes old items', 'It locks the table', 'It only works at night'],
        answer: 0,
        why: 'A scan looks at every item, even when you want one. Use a query on a key or an index.',
      },
      {
        q: 'Which need points to RDS rather than DynamoDB?',
        options: ['New reports that join many tables', 'Millions of session lookups', 'A shopping cart', 'A game leaderboard'],
        answer: 0,
        why: 'Joins and unplanned questions are what SQL is made for.',
      },
    ],
  },
];
