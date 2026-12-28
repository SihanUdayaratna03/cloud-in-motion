import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const pro = [
  lesson({
    slug: 'vpc-advanced',
    title: 'VPC in depth: routes, NACLs, endpoints',
    group: 'Networks',
    blurb: 'How a packet really finds its way, and how to keep it off the internet.',
    learn: ['How a route is chosen', 'Security group or network ACL', 'Reaching S3 without the internet'],
    plates: `vpc 0,-3 18x15 net VPC 10.0.0.0/16
pri 1.2,-2 8x12.6 private Private subnet
dat 10.4,-2 6.6x12.6 private Data subnet`,
    nodes: `net globe -7,8 neutral Internet
app server 5,1.5 compute App
rt card:route 5,7 network Route table
acl card:list 9.8,7.6 security Network ACL
db db 13.8,1.5 database Database
gwe tile:route 13.8,7.6 network Gateway endpoint
s3 bucket 22,7.6 storage S3
pl tile:lock 5,-6.5 network Interface endpoint
sm card:key 13.8,-6.5 security Secrets Manager
log card:list 22,1.5 ops Flow logs`,
    links: `rt net via 5,8
app rt
app db
rt gwe via 5,9.8 13.8,9.8
gwe s3
app pl
pl sm
db log`,
    steps: [
      how(
        'The longest match wins',
        [
          'Every subnet has a **route table**: for this address, go there. When two routes fit, the **more specific** one is used.',
          '`10.0.0.0/16` stays inside the VPC. `0.0.0.0/0` means everything else, and goes to a NAT or internet gateway.',
        ],
        { add: 'net vpc pri dat app rt db', flow: 'app>db>app, ~app>rt>net', notes: 'rt: 10.0.0.0/16 before 0.0.0.0/0' },
      ),
      how(
        'Two firewalls, different characters',
        [
          'The **security group** guards a server and remembers conversations. The **network ACL** guards the edge of a subnet and forgets everything.',
          'So in an ACL you must allow the reply too, on high port numbers. That is the classic “it works one way” bug.',
        ],
        {
          add: 'acl',
          focus: 'app db acl',
          compare: {
            'Security group': ['On a server', 'Allow rules only', 'Replies are automatic'],
            'Network ACL': ['On a subnet', 'Allow and deny, in number order', 'Replies need a rule'],
          },
          flow: '!db>app@.5',
        },
      ),
      how(
        'S3 without the internet',
        [
          'A private server reading from S3 would go out through NAT, and you pay for every gigabyte. A **gateway endpoint** puts S3 and DynamoDB in your route table instead.',
          'It costs nothing. Add one to every VPC.',
        ],
        { add: 'gwe s3', drop: 'acl net', focus: 'app rt gwe s3', flow: '~app>rt>gwe>s3*2', notes: 'gwe: Free' },
      ),
      how(
        'Everything else: PrivateLink',
        [
          'Other services use an **interface endpoint**: a private address inside your subnet that leads to Secrets Manager, SQS or a partner’s product. This is **PrivateLink**.',
          'These are billed by the hour, so add the ones you use.',
        ],
        { add: 'pl sm', focus: 'app pl sm', flow: 'app>pl>sm>pl>app', notes: 'pl: 10.0.1.77' },
      ),
      hands(
        'Who was refused?',
        [
          '**Flow logs** record every connection and whether it was accepted. When something cannot connect, look for `REJECT`.',
          '**Reachability Analyzer** goes further: name a start and an end, and it says which setting blocks the path.',
        ],
        {
          add: 'log',
          focus: 'db log app',
          flow: '~db>log',
          cmd: ['A line from a flow log', '10.0.1.20 10.0.2.9 49152 5432 6 REJECT OK'],
          notes: 'log: Port 5432, REJECT',
        },
      ),
      recap(
        'Follow the packet',
        'When a connection fails, walk the path: route out, ACL, security group, and the route back.',
        [
          'The most specific route wins',
          'Security groups remember, ACLs do not',
          'Gateway endpoints for S3 and DynamoDB are free',
          'Flow logs show what was refused',
        ],
        { add: 'acl', flow: 'app>db>app, ~app>rt>gwe>s3, app>pl>sm' },
      ),
    ],
    quiz: [
      ask(
        'Requests arrive but replies never leave the subnet. What is a likely cause?',
        'A network ACL without a rule for the reply',
        ['A security group without an outbound rule for replies', 'A full disk', 'The wrong AMI'],
        'ACLs do not remember connections, so both directions need rules.',
      ),
      ask(
        'A private server reads terabytes from S3 through NAT. What saves money?',
        'A gateway endpoint for S3',
        ['A bigger NAT gateway', 'A second VPC', 'Making the bucket public'],
        'The endpoint is free and takes the traffic off NAT.',
      ),
      ask(
        'Two routes match an address. Which is used?',
        'The more specific one',
        ['The oldest', 'The first in the list', 'Both, in turn'],
        'A /24 beats a /16, which beats 0.0.0.0/0.',
      ),
    ],
  }),
  lesson({
    slug: 'hybrid-network',
    title: 'Peering, Transit Gateway, VPN',
    group: 'Networks',
    blurb: 'Joining many networks, and the office, without a tangle.',
    learn: ['When peering is enough', 'What a Transit Gateway fixes', 'VPN or Direct Connect'],
    nodes: `a gate -7,-3 network VPC A
b gate 7,-3 network VPC B
c gate -7,9 network VPC C
d gate 7,9 network VPC D
tgw block:fork 0,3 network Transit Gateway
off building 16,3 neutral Your office
vpn card:lock 8,3 security VPN
dx block:bolt 14,-4 network Direct Connect`,
    links: `a b
a c
b d
c d
a d via -2,-3 -2,9 hold
tgw a via 0,0 -7,0
tgw b via 0,0 7,0
tgw c via 0,6 -7,6
tgw d via 0,6 7,6
vpn tgw
off vpn
off dx via 16,-4
dx tgw via 11,-4 11,1.5 0,1.5`,
    steps: [
      idea(
        'Two networks: shake hands',
        [
          '**VPC peering** joins two VPCs so they can use private addresses with each other. It is simple and has no hourly charge.',
          'Their address ranges must not overlap. Plan ranges before you create the second VPC, because you cannot renumber later.',
        ],
        { add: 'a b', flow: 'a>b>a*2' },
      ),
      watch(
        'Ten networks: a tangle',
        [
          'Peering is not passed on. If A knows B and B knows D, A still cannot reach D. Every pair needs its own link.',
          'Four networks need 6 links. Ten need 45.',
        ],
        { add: 'c d a-d', flow: '!a>b>d@.5', notes: 'd: Never met A' },
      ),
      how(
        'A hub in the middle',
        [
          'A **Transit Gateway** is a cloud router. Each network connects once, and route tables on the hub decide who may talk to whom.',
          'Live and test can share the hub and still never see each other. You pay per connection and per gigabyte.',
        ],
        { add: 'tgw', drop: 'a-b a-c b-d c-d a-d', flow: 'a>tgw>d, ~b>tgw>c' },
      ),
      how(
        'Bringing in the office: VPN',
        [
          'A **Site-to-Site VPN** is an encrypted tunnel over the internet. It is ready within an hour and costs little.',
          'It always comes with two tunnels. Set up both, or the first maintenance will cut you off. The internet decides how fast it is.',
        ],
        { add: 'off vpn', focus: 'off vpn tgw', flow: 'off>vpn>tgw>a' },
      ),
      how(
        'A cable of your own: Direct Connect',
        [
          '**Direct Connect** is a private line into AWS: steady delay, high speed, cheaper data out. It takes weeks to arrange.',
          'It is private but **not encrypted by itself**. Many companies keep the VPN as a backup.',
        ],
        { add: 'dx', focus: 'off dx vpn tgw', flow: '~off>dx>tgw*3', notes: 'dx: Weeks to install' },
      ),
      recap(
        'Count the networks',
        'Two or three: peer them. More, or an office: use a hub.',
        [
          'Peering is one to one and does not pass on',
          'Transit Gateway connects many through one hub',
          'VPN is quick, Direct Connect is steady',
          'Never let address ranges overlap',
        ],
        { flow: 'off>vpn>tgw>b, ~off>dx>tgw>c' },
      ),
    ],
    quiz: [
      ask(
        'A is peered with B, and B with C. Can A reach C?',
        'No, peering is not passed on',
        ['Yes, through B', 'Yes, but slowly', 'Only at night'],
        'A and C need their own peering, or a Transit Gateway.',
      ),
      ask(
        'You need a link to the office by tomorrow. What do you choose?',
        'Site-to-Site VPN',
        ['Direct Connect', 'CloudFront', 'A gateway endpoint'],
        'A VPN runs over the internet you already have.',
      ),
      ask(
        'Is traffic on Direct Connect encrypted by default?',
        'No',
        ['Yes, always', 'Only in Europe', 'Only for S3'],
        'It is private, not encrypted. Add a VPN or MACsec if you need encryption.',
      ),
    ],
  }),
  lesson({
    slug: 'iam-advanced',
    title: 'IAM in depth',
    group: 'Security and accounts',
    blurb: 'How AWS decides, step by step, and how accounts trust each other.',
    learn: ['The order in which policies are read', 'Crossing accounts with roles', 'Conditions, boundaries and Access Analyzer'],
    plates: `one -4,-3 14x13 land Account: Dev
two 13,-3 10x13 land Account: Live`,
    nodes: `u person -9,3 neutral Developer
deny card:cross 0,-0.5 security Explicit deny?
scp card:shield 0,6.6 security Allowed by SCP?
pol card:check 6,3 security Allowed by policy?
sts block:clock 11.5,3 security STS
role card:key 17,0 security Role in Live
s3 bucket 17,6.4 storage Live bucket
aa card:search 27,3 ops Access Analyzer`,
    links: `u deny via -4.6,3 -4.6,-0.5
deny scp
scp pol via 6,6.6
pol sts
sts role via 14,3 14,0
role s3
aa s3 via 27,6.4`,
    steps: [
      how('The decision, in order', ['For each request AWS gathers every policy that applies and asks:'], {
        list: [
          'Does anything **deny** it? Then no',
          'Does the organization’s guardrail (SCP) permit it?',
          'Does the person’s or the resource’s policy **allow** it?',
          'If nothing says yes, the answer is no',
        ],
        add: 'one u deny scp pol',
        flow: 'u>deny>scp>pol',
      }),
      how(
        'Policies on both sides',
        [
          'An **identity policy** sits on a person or role: what may I do? A **resource policy** sits on a bucket or queue: who may use me?',
          'Inside one account either can say yes. **Across accounts both must**.',
        ],
        { add: 'two s3', focus: 'pol s3', notes: 'pol: I may read | s3: They may read me' },
      ),
      how(
        'Borrowing a role next door',
        [
          'Your developer lives in the Dev account and needs to look at Live. Do not create a second user there.',
          'Live has a role that **trusts** Dev. The developer calls **STS**, puts the role on, and gets keys that end within hours.',
        ],
        {
          add: 'sts role',
          focus: 'u pol sts role s3',
          flow: 'pol>sts>role>s3',
          cmd: [
            'Put on a role',
            'aws sts assume-role \\\n  --role-arn arn:aws:iam::222222222222:role/ReadLive \\\n  --role-session-name nimali',
          ],
        },
      ),
      how(
        'Conditions: yes, but only if',
        [
          'A policy can add **conditions**: only with MFA, only from the office network, only over HTTPS, only for things tagged with your team.',
          'Tags scale well. One policy, “you may touch what carries your team’s tag”, replaces fifty.',
        ],
        { focus: 'pol role', cmd: ['Only with MFA', '"Condition": {\n  "Bool": { "aws:MultiFactorAuthPresent": "true" }\n}'] },
      ),
      watch(
        'Letting others hand out rights',
        [
          'If a developer may create roles, they could create one stronger than themselves. A **permissions boundary** sets the ceiling for whatever they create.',
          '**Access Analyzer** finds buckets and roles open to outsiders, shows permissions nobody uses, and can draft a tighter policy from real activity.',
        ],
        { add: 'aa', focus: 'aa s3 role', flow: '~aa>s3', notes: 'aa: Open to outsiders?' },
      ),
      recap(
        'Deny, guardrail, allow, else no',
        'With this order in mind you can explain almost any “AccessDenied”.',
        [
          'One deny beats every allow',
          'Across accounts, both sides must agree',
          'Assume a role instead of making more users',
          'Conditions and boundaries keep power small',
        ],
        { flow: 'u>deny>scp>pol>sts>role>s3' },
      ),
    ],
    quiz: [
      ask(
        'A bucket in another account does not list you in its policy, but your own policy allows reading it. Can you read?',
        'No, both sides must allow it',
        ['Yes, your policy is enough', 'Yes, with MFA', 'Only once'],
        'Across accounts the resource has to agree too.',
      ),
      ask(
        'What does STS give you when you assume a role?',
        'Temporary credentials',
        ['A new user', 'The root password', 'A permanent key'],
        'They end by themselves, so a leak is worth much less.',
      ),
      ask(
        'What does a permissions boundary do?',
        'Sets the most that a role can ever have',
        ['Grants admin rights', 'Blocks a Region', 'Encrypts a policy'],
        'It gives nothing by itself. It only limits what other policies may grant.',
      ),
    ],
  }),
  lesson({
    slug: 'organizations',
    title: 'Organizations and Control Tower',
    group: 'Security and accounts',
    blurb: 'Why big companies have hundreds of accounts, and how they stay in charge.',
    learn: ['Why accounts are walls', 'What an SCP can and cannot do', 'One login for all accounts'],
    plates: `org 0,-6 24x20 land Organization
sec 1.2,-5 10.4x8 private OU: Security
wrk 12.6,-5 10.2x17.6 public OU: Workloads
san 1.2,4.4 10.4x8.2 plain OU: Sandbox`,
    nodes: `mgt building -5,2 neutral Management account
log card:list 4.4,-1.6 ops Log archive
aud card:eye 9,-1.6 security Audit
live server 17.6,-1.6 compute Shop live
test server 17.6,7.6 compute Shop test
play tile:code 6,8 integration Playground
scp card:shield 12,-10 security SCP
sso gate:user -5,10 security Identity Center
bill card:coin -5,-6 ops One bill`,
    links: `mgt log via -5,-1.6
log aud
mgt bill
scp live via 17.6,-10
sso play via 1,10 1,8
sso test via 17.6,10
live test`,
    steps: [
      idea(
        'An account is a wall',
        [
          'Inside one account, a mistake can reach everything. Between accounts, nothing passes unless both sides allow it.',
          'So companies give live, test and every experiment its **own account**. **AWS Organizations** keeps them together and adds up one bill.',
        ],
        {
          add: 'mgt org live test play wrk san bill',
          plain: 'Flats in a building. A fire in one kitchen should not burn down the neighbours.',
        },
      ),
      how(
        'Sort them into units',
        [
          'Accounts are grouped in **organizational units**, or OUs, by purpose: security, workloads, sandbox. Rules are set on an OU and reach every account in it.',
        ],
        { add: 'sec log aud', flow: '~mgt>log>aud' },
      ),
      how(
        'SCP: the outer fence',
        [
          'A **service control policy** sets the most that an account can do, administrators included. “Nobody leaves these two Regions.” “Nobody switches off CloudTrail.”',
          'It **never grants** anything. People still need normal IAM permissions inside the fence.',
        ],
        { add: 'scp', focus: 'scp live', flow: '!scp>live@.8', notes: 'live: Only Mumbai and Singapore' },
      ),
      how(
        'One login for all of it',
        [
          '**IAM Identity Center** gives each person one sign-in and a list of the accounts and roles they may use. When someone leaves, you close one login instead of forty.',
        ],
        { add: 'sso', focus: 'sso play test', flow: 'sso>play, sso>test' },
      ),
      hands(
        'Do not build this by hand',
        [
          '**Control Tower** sets up the whole arrangement in about an hour: OUs, log archive, audit account, guardrails, and a form for ordering new accounts.',
          'Keep the management account empty. No apps, few people. It holds the keys to everything.',
        ],
        { focus: 'mgt log aud', notes: 'mgt: Keep it empty' },
      ),
      recap(
        'Many small rooms, one house',
        'Even a team of three gains from separate accounts for live and test.',
        [
          'Accounts limit the damage of a mistake',
          'SCPs limit, IAM grants',
          'Identity Center is the one front door',
          'Control Tower builds the standard layout',
        ],
        { flow: 'sso>play, sso>test, ~mgt>log' },
      ),
    ],
    quiz: [
      ask(
        'An SCP allows S3. A new user has no other policy. Can they use S3?',
        'No, an SCP never grants anything',
        ['Yes', 'Only for reading', 'Only in one Region'],
        'The SCP sets the outer limit. IAM still has to allow it.',
      ),
      ask(
        'What should run in the management account?',
        'As little as possible',
        ['The live shop', 'All databases', 'Student labs'],
        'SCPs do not limit that account, so keep it quiet and well guarded.',
      ),
      ask(
        'Why separate accounts for live and test?',
        'A mistake in one cannot reach the other',
        ['It is faster', 'Test is always free', 'AWS requires it'],
        'The account is the strongest wall AWS offers.',
      ),
    ],
  }),
  lesson({
    slug: 'encryption',
    title: 'KMS and Secrets Manager',
    group: 'Security and accounts',
    blurb: 'Locked data, locked keys, and passwords that change themselves.',
    learn: ['What envelope encryption means', 'Who really controls access', 'Where passwords belong'],
    nodes: `app server -8,3 compute App
kms block:key 0,-3 security KMS key
dk card:key 0,3 security Data key
file card:doc 7,3 neutral File
s3 bucket 14,3 storage S3
sm card:lock 0,9.5 security Secrets Manager
db db 14,9.5 database Database
tr card:eye 9,-3 ops CloudTrail`,
    links: `app kms via -8,-3
kms dk
dk file
file s3
app sm via -8,9.5
sm db
kms tr`,
    steps: [
      idea(
        'Two moments to protect',
        [
          'Data can be read **on the way** (use HTTPS, with a free certificate from ACM) or **where it rests**, on a disk.',
          'S3 encrypts new objects by default. For EBS, RDS and others, tick the box when you create them. Adding it later means making a copy.',
        ],
        { add: 'app file s3', flow: '~file>s3' },
      ),
      how(
        'A key for the key',
        [
          'Your file is locked with a **data key**. That key is then locked with a master key in **KMS**, which never leaves AWS hardware.',
          'You store the locked file and the locked key together. This is **envelope encryption**.',
        ],
        {
          add: 'kms dk',
          flow: '~kms>dk>file>s3',
          plain: 'The house key is in a small safe by the door. Only the bank knows how to open the safe.',
        },
      ),
      how(
        'Two locks on every read',
        [
          'To open the file, you need permission for S3 **and** for the key. So a bucket opened by mistake still shows only noise.',
          'Every use of the key is written to CloudTrail. AWS-managed keys are free. Your own key costs a little and lets you decide who may use it.',
        ],
        { add: 'tr', focus: 'app kms s3 tr', flow: 'app>kms>tr', notes: 'tr: Used by app, 14:05' },
      ),
      how(
        'Passwords: Secrets Manager',
        [
          'The app asks **Secrets Manager** for the database password when it starts. Nothing is in the code. The service can also **change the password** on a schedule and update the database.',
          'For plain settings, **Parameter Store** is simpler and has a free tier.',
        ],
        { add: 'sm db', focus: 'app sm db', flow: 'app>sm>db', notes: 'sm: New one every 30 days' },
      ),
      watch(
        'Deleting a key deletes the data',
        [
          'Without its key, encrypted data is noise forever. So KMS makes you wait 7 to 30 days before it deletes a key. **Disable** it first and see who complains.',
        ],
        { focus: 'kms s3 file', down: 'kms', flow: '!file>s3@.6', notes: 'kms: Deletes in 30 days' },
      ),
      recap(
        'Lock it, and guard the key',
        'Encryption is easy to switch on. The real question is who may use the key.',
        [
          'HTTPS on the way, KMS at rest',
          'Reading needs access to the data and to the key',
          'Passwords live in Secrets Manager',
          'Disable a key before you delete it',
        ],
        { flow: '~kms>dk>file>s3, app>sm>db' },
      ),
    ],
    quiz: [
      ask(
        'Someone may read a bucket but not use its KMS key. What do they see?',
        'Access denied, the file stays closed',
        ['The file as usual', 'Half the file', 'Only pictures'],
        'Reading needs both permissions.',
      ),
      ask(
        'What happens to data when its only key is deleted?',
        'It can never be read again',
        ['AWS restores it', 'It becomes public', 'It moves to Glacier'],
        'That is why there is a waiting period.',
      ),
      ask(
        'Where should an app get the database password?',
        'From Secrets Manager when it starts',
        ['From a file in Git', 'From a chat message', 'From the user'],
        'Then it can be changed without touching the code.',
      ),
    ],
  }),
  lesson({
    slug: 'aurora',
    title: 'Aurora',
    group: 'Data in depth',
    blurb: 'A database whose storage heals itself, and what that makes possible.',
    learn: ['Why storage is separate', 'Reader and writer addresses', 'Serverless, global, and DSQL'],
    plates: `cl -1,-3.5 14x6 plain Database servers
vol -1,4.5 14x6.5 private Shared storage over three zones`,
    nodes: `app server -8,-0.5 compute App
w db 2,-0.5 database Writer
r1 db 6.4,-0.5 database Reader
r2 db 10.8,-0.5 database Reader
a disk 2,7.4 storage Zone A
b disk 6.4,7.4 storage Zone B
c disk 10.8,7.4 storage Zone C
rem db 20,-0.5 database Other Region
rs disk 20,7.4 storage Its storage`,
    links: `app w
w a
r1 b
r2 c
a b
b c
app r1 via -8,-4.6 6.4,-4.6 hold
c rs
rem rs`,
    steps: [
      idea(
        'One disk, many servers',
        [
          'In a normal database every copy has its own disk and must repeat every write. **Aurora** splits the two: a few servers on top, one shared storage underneath.',
          'It speaks MySQL or PostgreSQL, so your app barely notices.',
        ],
        { add: 'app cl vol w a b c', flow: '~app>w>a>b>c' },
      ),
      how(
        'Six copies',
        [
          'Each piece of data is kept **six times over three zones**. Losing a whole zone does not stop writes, and storage repairs itself and grows by itself.',
        ],
        { focus: 'a b c', down: 'b', flow: '~a>b>c', notes: 'b: Zone B is down | a: Still writing' },
      ),
      how(
        'Readers, and a quick swap',
        [
          'Add up to 15 **readers**. They use the same storage, so they are only milliseconds behind. If the writer dies, a reader takes over, often within 30 seconds.',
          'Your app uses two addresses: the **writer** endpoint for changes, the **reader** endpoint for lists and reports.',
        ],
        { add: 'r1 r2 app-r1', focus: 'app w r1 r2', flow: 'app>w, app>r1*3', notes: 'w: Changes | r1: Lists and reports' },
      ),
      how(
        'Capacity that breathes',
        [
          '**Aurora Serverless v2** adds and removes power in small steps, second by second, and can pause when idle. Good for test systems and uneven traffic.',
          'With steady heavy load, a fixed size is usually cheaper.',
        ],
        { focus: 'w r1 r2', notes: 'w: 2 at night, 40 at noon' },
      ),
      how(
        'Around the world',
        [
          '**Global Database** copies storage to another Region, usually in under a second. If your Region fails, you promote the other.',
          '**Aurora DSQL** is newer: a serverless PostgreSQL-compatible database where several Regions can write at once. It leaves out some PostgreSQL features, so check before you choose it.',
        ],
        { add: 'rem rs', focus: 'c rem rs', flow: '~a>b>c>rs*2', notes: 'rs: Under a second behind' },
      ),
      recap(
        'Compute above, storage below',
        'Start with RDS. Move to Aurora when you need more readers, faster failover, or a second Region.',
        [
          'Six copies over three zones',
          'Readers share the storage, so they are nearly live',
          'Use the writer and reader addresses correctly',
          'Serverless for uneven load, Global for other Regions',
        ],
        { flow: 'app>w, app>r1, ~a>b>c>rs' },
      ),
    ],
    quiz: [
      ask(
        'Why are Aurora readers almost up to date?',
        'They read the same storage as the writer',
        ['They ask the app', 'They copy once an hour', 'They have faster CPUs'],
        'There is no second disk to fill, so the delay is tiny.',
      ),
      ask(
        'Your reports slow down the writer. What do you change?',
        'Send reports to the reader endpoint',
        ['Add storage', 'Delete old backups', 'Turn off a zone'],
        'Readers exist to take reading work off the writer.',
      ),
      ask(
        'When is Serverless v2 a poor choice?',
        'Constant heavy load all day',
        ['A test system', 'Traffic with big peaks', 'A new app with unknown load'],
        'Flexible capacity costs more per unit than a fixed size.',
      ),
    ],
  }),
  lesson({
    slug: 'lambda-advanced',
    title: 'Lambda in depth',
    group: 'Modern apps',
    blurb: 'Concurrency, cold starts, failures, and the traps in production.',
    learn: ['What concurrency limits do', 'How failed events are retried', 'Safe releases with aliases'],
    plates: 'pool 3,-5 9x16 zone Running copies',
    nodes: `ev queue -7,3 integration Events
f1 tile:lambda 7,-2 compute Copy 1
f2 tile:lambda 7,3 compute Copy 2
f3 tile:lambda 7,8 compute Copy 3
px block:fork 14.6,3 network RDS Proxy
db db 21,3 database Database
dlq queue -7,10 security Failed events
al card:tag -7,-4 integration Alias: live`,
    links: `ev f1 via 0,3 0,-2
ev f2
ev f3 via 0,3 0,8
f1 px via 11,-2 11,3
f2 px
f3 px via 11,8 11,3
px db
ev dlq
al f1 via -1,-4 -1,-2`,
    steps: [
      how(
        'Concurrency is copies at work',
        [
          'If a function takes half a second and 100 requests arrive each second, about **50 copies** run at once. That number is the **concurrency**.',
          'An account starts with a shared limit, often 1,000 per Region. One runaway function can use it all and starve the others.',
        ],
        { add: 'ev pool f1 f2 f3', flow: 'ev>f1*2, ev>f2*2, ev>f3*2', notes: 'f2: 100 a second × 0.5 s' },
      ),
      how(
        'Reserve it, or warm it',
        [
          '**Reserved** concurrency keeps a share for one function and also caps it. **Provisioned** concurrency keeps copies warm, so nobody meets a cold start. You pay for those while they wait.',
          'More memory also brings more CPU. A bigger function often finishes sooner and costs the same.',
        ],
        {
          focus: 'f1 f2 f3',
          compare: {
            Reserved: ['A guaranteed share', 'Also a ceiling', 'No extra charge'],
            Provisioned: ['Already warm', 'No cold start', 'Billed while waiting'],
          },
        },
      ),
      watch(
        'A thousand copies, one database',
        ['Each copy opens its own connection. PostgreSQL gives up after a few hundred. **RDS Proxy** keeps a small pool and shares it.'],
        { add: 'px db', flow: 'ev>f1>px, ev>f2>px>db, ev>f3>px', notes: 'px: 1,000 in, 50 out' },
      ),
      how('What happens when it fails', ['It depends on who called:'], {
        list: [
          '**A web request**: the caller gets the error',
          '**An event**, such as from S3: Lambda tries twice more, then sends it to a failure destination if you set one',
          '**A queue**: the message returns and is tried again, so set a dead-letter queue',
        ],
        add: 'dlq',
        drop: 'px db',
        focus: 'ev f2 dlq',
        flow: '!ev>f2@.8, ~ev>dlq',
        notes: 'dlq: Look here every day',
      }),
      how(
        'Release a little at a time',
        [
          'Publishing freezes a numbered **version**. An **alias** such as `live` points to one, or splits: 95% to version 7, 5% to version 8.',
          'Keep shared libraries in a **layer**, and put the function in a VPC only if it must reach something private.',
        ],
        { add: 'al', focus: 'al f1 f2', flow: '~al>f1', notes: 'f1: Version 8, 5%' },
      ),
      recap(
        'Fast is easy, safe takes thought',
        'Most Lambda trouble in production is one of these four.',
        [
          'Know your concurrency, and reserve it for what matters',
          'Put a proxy in front of SQL databases',
          'Give failed events somewhere to land',
          'Release with versions and aliases',
        ],
        { add: 'px db', flow: 'ev>f1>px>db, ev>f2>px>db' },
      ),
    ],
    quiz: [
      ask(
        '200 requests a second, each takes 0.25 seconds. How many copies run at once?',
        'About 50',
        ['About 800', 'About 200', 'One'],
        'Requests per second times duration: 200 × 0.25.',
      ),
      ask(
        'Your PostgreSQL database reports “too many connections” from Lambda. What helps?',
        'RDS Proxy',
        ['More memory for the function', 'A longer timeout', 'A second alias'],
        'The proxy shares a small set of connections among many copies.',
      ),
      ask(
        'What does provisioned concurrency remove?',
        'Cold starts',
        ['Costs', 'IAM checks', 'Logs'],
        'Copies are prepared in advance, and you pay for them while they wait.',
      ),
    ],
  }),
  lesson({
    slug: 'step-functions',
    title: 'Step Functions',
    group: 'Modern apps',
    blurb: 'A flowchart that runs, remembers, retries and undoes.',
    learn: ['Why chains of functions go wrong', 'States, retries and catches', 'How to undo half an order'],
    plates: 'sm -3,-4 21x14.5 plain State machine: place order',
    nodes: `go person -8,3 neutral Order
pay tile:coin 0,3 compute Take payment
stk tile:list 6,-0.5 compute Reserve stock
shp tile:play 12.4,-0.5 compute Ship
ref tile:retry 6,7 security Refund
ok card:check 21,-0.5 storage Done
man person 21,7 neutral Manager`,
    links: `go pay
pay stk via 3,3 3,-0.5
stk shp
shp ok
stk ref
ref pay via 0,7
man shp via 12.4,7`,
    steps: [
      idea(
        'Who remembers the plan?',
        [
          'An order takes payment, reserves stock and ships. If function one calls two, and two calls three, who knows where an order is stuck? Who tries again?',
          '**Step Functions** keeps the plan in one place, and the functions stay small.',
        ],
        { add: 'go sm pay stk shp ok', flow: 'go>pay>stk>shp>ok' },
      ),
      how(
        'A flowchart that runs',
        [
          'You describe **states**: do a task, choose a path, wait, run things in parallel, repeat for each item. AWS remembers where every order is, for up to a year.',
          'It can call many AWS services directly, with no function in between.',
        ],
        { flow: 'go>pay>stk>shp>ok*3', notes: 'stk: Order 118 is here' },
      ),
      how(
        'Retry with patience',
        ['The payment service hiccups. Instead of code, you write a rule: try 3 times, wait 2 seconds, then 4, then 8.'],
        {
          focus: 'pay',
          flow: '!go>pay@.8, go>pay',
          cmd: [
            'A retry rule',
            '"Retry": [{\n  "ErrorEquals": ["States.TaskFailed"],\n  "IntervalSeconds": 2,\n  "BackoffRate": 2,\n  "MaxAttempts": 3\n}]',
          ],
        },
      ),
      how(
        'Undo what was done',
        [
          'Payment went through, but the shelf is empty. A **catch** sends the order to a refund step. Undoing earlier steps like this is called a **saga**.',
          'Across separate services there is no single “cancel” button, so you design one.',
        ],
        { add: 'ref', focus: 'pay stk ref', down: 'stk', flow: '!pay>stk, ~stk>ref>pay', notes: 'stk: Out of stock' },
      ),
      how(
        'Wait for a person',
        [
          'Orders over 1,000 dollars need a manager. The workflow **pauses**, for days if needed, and costs nothing while it waits.',
          '**Standard** workflows suit long, important work. **Express** suits huge numbers of short ones.',
        ],
        { add: 'man', focus: 'man shp', flow: '~man>shp', notes: 'man: Approve?' },
      ),
      recap(
        'Put the plan in one place',
        'When a process has more than two steps, draw it. Then let the drawing run.',
        [
          'States describe the flow, functions do the work',
          'Retries and catches are rules, not code',
          'A saga undoes earlier steps',
          'It can wait for a person',
        ],
        { flow: 'go>pay>stk>shp>ok*2, ~stk>ref>pay' },
      ),
    ],
    quiz: [
      ask(
        'What is a saga?',
        'Undoing earlier steps when a later one fails',
        ['A very long function', 'A type of database', 'A list of logs'],
        'Each step has a matching “undo”, such as a refund.',
      ),
      ask(
        'An approval may take four days. Which workflow type?',
        'Standard',
        ['Express', 'Neither can wait', 'A Lambda function that sleeps'],
        'Standard workflows can run for up to a year. Express stops after five minutes.',
      ),
      ask(
        'Where do you write “try three times, waiting longer each time”?',
        'In the workflow’s retry rule',
        ['In every function', 'In the database', 'In IAM'],
        'It keeps the functions simple and the behaviour visible.',
      ),
    ],
  }),
  lesson({
    slug: 'event-driven',
    title: 'Event-driven design',
    group: 'Modern apps',
    blurb: 'Services that react to news instead of calling each other.',
    learn: ['Events against commands', 'Rules, filters and replay in EventBridge', 'Four habits that keep it sane'],
    plates: 'bus -2,0.4 7x5 plain Event bus',
    nodes: `ord tile:list -8,3 compute Orders
eb block:fork 1.4,3 integration EventBridge
ml tile:mail 10,-3 compute Email
st tile:cube 10,3 compute Stock
fr tile:shield 10,9 security Fraud check
arc bucket 1.4,9.5 storage Archive
sch card:clock 1.4,-4 ops Scheduler
q queue 17,3 integration Queue
new tile:chart 17,9 ops Analytics`,
    links: `ord eb
eb ml via 6,3 6,-3
eb st
eb fr via 6,3 6,9
eb arc
sch eb
st q hold
fr new hold`,
    steps: [
      idea(
        'Tell, do not ask',
        [
          'A **command** says “send this email”. The sender must know who does it. An **event** says “order 118 was placed”, and whoever cares reacts.',
          'The orders team never needs to hear about the email team’s plans.',
        ],
        { add: 'ord eb bus', flow: 'ord>eb*2', plain: 'A noticeboard in the hallway instead of knocking on every door.' },
      ),
      how(
        'Rules pick the readers',
        [
          'Events arrive on a **bus**. Each **rule** describes what it wants, and EventBridge delivers matching events to a function, a queue or another service.',
        ],
        {
          add: 'ml st fr',
          flow: 'ord>eb>ml, ord>eb>st, ~ord>eb>fr',
          cmd: ['Only orders above 100', '{\n  "detail-type": ["OrderPlaced"],\n  "detail": { "total": [{ "numeric": [">", 100] }] }\n}'],
          notes: 'fr: Only above 100',
        },
      ),
      how(
        'A new reader, no meeting',
        [
          'Marketing wants numbers. They add a rule, and nobody changes the orders service. With an **archive** they can even **replay** last month’s events into it.',
        ],
        { add: 'arc new fr-new', focus: 'eb arc fr new', flow: '~arc>eb>fr>new', notes: 'arc: Replay November' },
      ),
      watch('Four habits', ['Events can arrive **twice**, **late**, or **out of order**.'], {
        list: [
          'Give each event an ID, and ignore one you have seen',
          'Put a queue in front of slow readers',
          'Never assume order without checking',
          'Add fields, but do not rename or remove them',
        ],
        add: 'q st-q',
        focus: 'st q ml',
        flow: 'eb>st>q',
        notes: 'st: Seen 118 already',
      }),
      watch(
        'Not everything is an event',
        [
          'A customer checking out needs an answer now. Call that service directly. And an event chain that nobody can draw is worse than one clear workflow: for steps in a fixed order use Step Functions.',
          'For timed jobs there is **EventBridge Scheduler**.',
        ],
        { add: 'sch', focus: 'sch eb', flow: '~sch>eb', notes: 'sch: Daily at 07:00' },
      ),
      recap(
        'News travels, services stay apart',
        'Use events between teams and services. Use direct calls when someone is waiting.',
        [
          'An event says what happened, not what to do',
          'Rules decide who hears it',
          'Handle repeats, delays and disorder',
          'Archive events so you can replay them',
        ],
        { flow: 'ord>eb>ml, ord>eb>st, ~eb>arc' },
      ),
    ],
    quiz: [
      ask(
        'Which of these is an event?',
        '“Order 118 was placed”',
        ['“Send an email to Nimal”', '“Delete the file”', '“Start the server”'],
        'It states a fact and leaves the reaction to others.',
      ),
      ask(
        'The same event arrives twice. What should the reader do?',
        'Recognise its ID and skip the repeat',
        ['Charge the customer again', 'Shut down', 'Delete the bus'],
        'At-least-once delivery means repeats are normal.',
      ),
      ask(
        'A new team wants to react to orders. Who must change code?',
        'Only the new team',
        ['The orders team', 'Every team', 'AWS support'],
        'They add a rule and a target. The sender stays as it is.',
      ),
    ],
  }),
  lesson({
    slug: 'eks',
    title: 'EKS: Kubernetes on AWS',
    group: 'Modern apps',
    blurb: 'Pods, nodes and the control loop, and what AWS takes off your hands.',
    learn: ['The words you must know', 'How a cluster grows', 'What upgrades really cost'],
    plates: `cp -9,-3 8x12.5 land Control plane, run by AWS
wk 3,-3 17x12.5 zone Your nodes`,
    nodes: `api gate -5,0 network API server
etc db -5,6 database Cluster state
yml card:doc -15,0 ops deployment.yaml
n1 server 7,0 compute Node
n2 server 7,6 compute Node
p1 container 12,0 integration Pod
p2 container 12,6 integration Pod
p3 container 16.6,3 integration Pod
kar block:scale 7,-8 ops Karpenter
svc block:fork 24,3 network Load balancer`,
    links: `yml api
api etc
api n1
api n2 via -1,0 -1,6
n1 p1
n2 p2
p1 p3 via 16.6,0
p2 p3 via 16.6,6
svc p3
kar n1`,
    steps: [
      idea(
        'You say what, it works out how',
        [
          '**Kubernetes** runs containers over many machines. You write down the wish: “three copies of the shop”. It compares wish and reality all day long and fixes the difference.',
        ],
        {
          add: 'yml cp api etc',
          flow: '~yml>api>etc',
          cmd: ['Three copies, please', 'apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: shop }\nspec:\n  replicas: 3'],
        },
      ),
      how('Four words', ['With these you can follow most conversations:'], {
        list: [
          '**Pod**: one or a few containers that live together',
          '**Node**: a computer that runs pods',
          '**Deployment**: keeps the right number of pods',
          '**Service**: one stable address for them',
        ],
        add: 'wk n1 n2 p1 p2 p3 svc',
        flow: '~api>n1>p1, ~api>n2>p2, svc>p3',
      }),
      how(
        'What EKS does',
        [
          '**EKS** runs the control plane over several zones, for an hourly fee per cluster. The nodes are yours, unless you use **EKS Auto Mode** or Fargate, where AWS runs those too.',
        ],
        {
          focus: 'api etc',
          compare: {
            'AWS looks after': ['API server', 'Cluster state', 'Its backups'],
            'You look after': ['Nodes, unless Auto Mode', 'Your YAML', 'Upgrades'],
          },
        },
      ),
      how(
        'Growing twice',
        [
          'More visitors: the **Horizontal Pod Autoscaler** adds pods. No room left: **Karpenter** starts a node of the right size, and removes it when it is idle.',
          'It needs honest **requests** for CPU and memory in your YAML. Wrong numbers waste money or crash pods.',
        ],
        { add: 'kar', focus: 'kar n1 p1 p3', flow: '~kar>n1>p1>p3', notes: 'kar: One more node' },
      ),
      watch(
        'The upgrade train',
        [
          'A Kubernetes version gets about 14 months of standard support on EKS. After that you pay much more for extended support. So plan an upgrade every few months, for good.',
          'If nobody on the team wants that job, ECS will make you happier.',
        ],
        { focus: 'api n1 n2', notes: 'api: Upgrade due' },
      ),
      recap(
        'Powerful, and never finished',
        'Choose Kubernetes for what it gives, not for the name.',
        [
          'You declare a wish, controllers keep it true',
          'EKS runs the control plane',
          'Pods scale first, then nodes',
          'Plan regular upgrades',
        ],
        { flow: '~yml>api>n1>p1, ~api>n2>p2, svc>p3*2' },
      ),
    ],
    quiz: [
      ask(
        'A pod crashes. Who starts a new one?',
        'Kubernetes, to match the wished number',
        ['You, by hand', 'AWS support', 'The load balancer'],
        'The control loop sees two where there should be three.',
      ),
      ask(
        'Pods are waiting because no node has room. What fixes it?',
        'Karpenter adds a node',
        ['The Pod Autoscaler adds pods', 'A longer YAML', 'Deleting the service'],
        'More pods would only wait too. The cluster needs another computer.',
      ),
      ask(
        'A team of two has one web app and no Kubernetes knowledge. What suits them?',
        'ECS on Fargate',
        ['EKS with their own nodes', 'Two EKS clusters', 'Outposts'],
        'It does what they need without the upkeep of a cluster.',
      ),
    ],
  }),
  lesson({
    slug: 'tracing',
    title: 'Observability: traces and SLOs',
    group: 'Operating at scale',
    blurb: 'Following one request through ten services, and deciding what good means.',
    learn: ['How a trace is built', 'What to measure for users', 'What an error budget is'],
    plates: 'sys -6,-3 21x12 plain One request',
    nodes: `u person -11,3 neutral User
gw gate -3,3 network API
o tile:lambda 2.4,0 compute Orders
p container 7,5.6 compute Payments
db db 12,0 database Database
x card:pulse 4,-8 ops Traces
col block:fork -6,-8 integration OpenTelemetry
slo card:chart 13,-8 ops SLO
rum card:eye -14,-3 ops Real users`,
    links: `u gw
gw o via -0.4,3 -0.4,0
o p via 2.4,5.6
o db
o col via 2.4,-5 -6,-5
col x
x slo
rum u via -11,-3`,
    steps: [
      idea(
        'Slow, but where?',
        [
          'Checkout takes 4 seconds. It passes through ten services, and each team says “we are fine”. Metrics and logs of single services cannot show the **journey**.',
        ],
        { add: 'u sys gw o p db', flow: 'u>gw>o>db>o>gw>u, ~o>p', notes: 'u: 4 seconds' },
      ),
      how(
        'A number that travels',
        [
          'The first service gives the request a **trace ID** and passes it along. Each service reports its part, a **span**: start, end, result. Put together, you see a timeline.',
          'Use **OpenTelemetry** to send them. It is an open standard, and AWS now recommends it over the old X-Ray SDKs.',
        ],
        { add: 'col x', flow: 'u>gw>o>db, ~o>col>x', notes: 'x: Payments took 3.6 s' },
      ),
      how(
        'What users feel',
        [
          'Four numbers tell most of the story of a service: how many requests, how many fail, how long they take, and how full it is.',
          'Watch the slowest 1%, not the average. **Real user monitoring** and **synthetic** checks show what browsers see, even when nobody is visiting.',
        ],
        { add: 'rum', focus: 'rum u gw', flow: '~rum>u', notes: 'rum: Slowest 1%: 6 s' },
      ),
      how(
        'Agree on “good enough”',
        [
          'An **SLO** is a promise with a number: “99.9% of checkouts succeed within 2 seconds each month”. The missing 0.1%, about 43 minutes, is your **error budget**.',
          'Budget left? Release faster. Budget gone? Fix before adding features.',
        ],
        { add: 'slo', focus: 'x slo', flow: '~x>slo', notes: 'slo: 12 minutes left' },
      ),
      watch(
        'Alarm on pain, not on noise',
        [
          'Wake people when the budget burns fast, not when a CPU is at 80%. And do not store every trace of every request: keep all the errors and a small sample of the rest.',
        ],
        { focus: 'slo x col', notes: 'col: Keep errors, sample the rest' },
      ),
      recap(
        'Metrics, logs, traces, promise',
        'You cannot fix what you cannot see, and you cannot finish without knowing what good is.',
        [
          'A trace follows one request across services',
          'OpenTelemetry works with many tools',
          'Measure what users feel, including the slowest',
          'An SLO turns arguments into arithmetic',
        ],
        { flow: 'u>gw>o>db, ~o>col>x>slo' },
      ),
    ],
    quiz: [
      ask(
        'What connects the parts of one request?',
        'The trace ID passed along with it',
        ['The same server', 'The same developer', 'The AWS bill'],
        'Every service adds its span to the same ID.',
      ),
      ask(
        'The SLO is 99.9% in a 30-day month. How much failure is allowed?',
        'About 43 minutes',
        ['None', 'About 7 hours', 'About 3 days'],
        'A month has 43,200 minutes, and 0.1% of that is 43.',
      ),
      ask(
        'The error budget is used up. What should the team do?',
        'Fix reliability before new features',
        ['Release faster', 'Raise the average', 'Turn off tracing'],
        'That is the agreement an SLO makes.',
      ),
    ],
  }),
  lesson({
    slug: 'systems-manager',
    title: 'Systems Manager and Config',
    group: 'Operating at scale',
    blurb: 'Looking after five hundred servers without logging in to one.',
    learn: ['Sessions, patches and runbooks', 'How rules are checked all day', 'Quick wins with Trusted Advisor'],
    plates: 'fl 5,-4 14x15 zone Your fleet',
    nodes: `you person -10,3 neutral You
ssm block:gear -2,3 ops Systems Manager
s1 server 9,-1 compute Web
s2 server 15,-1 compute Web
s3 server 9,7 compute Jobs
s4 server 15,7 compute Office server
ps card:key -2,-4 security Parameters
cfg card:check 24,-1 ops AWS Config
rem block:retry 24,7 ops Runbook
adv card:coin -2,10 ops Trusted Advisor`,
    links: `you ssm
ssm s1 via 2,3 2,-1
ssm s3 via 2,3 2,7
s1 s2
s3 s4
ps ssm
s2 cfg
cfg rem
rem s4
you adv via -10,10`,
    steps: [
      idea(
        'Five hundred servers',
        [
          'Logging in one by one does not work any more. **Systems Manager** talks to a small agent on each server, in AWS or in your own building, and does things to all of them.',
        ],
        { add: 'you ssm fl s1 s2 s3 s4', flow: 'you>ssm>s1>s2, you>ssm>s3>s4' },
      ),
      hands(
        'Log in without a door',
        [
          '**Session Manager** opens a terminal through that agent. No open port 22, no key files, and every session is recorded.',
          '**Run Command** sends one command to every server with a certain tag.',
        ],
        {
          focus: 'you ssm s1',
          flow: 'you>ssm>s1>ssm>you',
          cmd: [
            'A shell, and a command for many',
            'aws ssm start-session --target i-0abc1234\n\naws ssm send-command \\\n  --document-name AWS-RunShellScript \\\n  --targets Key=tag:role,Values=web \\\n  --parameters commands="uptime"',
          ],
        },
      ),
      how(
        'Patches on a schedule',
        [
          '**Patch Manager** installs updates in a **maintenance window**: test servers on Tuesday, live ones on Thursday, a few at a time. Afterwards it reports who is still behind.',
          '**Parameter Store** keeps settings and simple secrets in one place.',
        ],
        { add: 'ps', focus: 'ssm s1 s2 s3 s4 ps', flow: '~ps>ssm>s1>s2, ~ssm>s3>s4', notes: 's4: Behind: 3 updates' },
      ),
      how(
        'Is it still as it should be?',
        [
          '**AWS Config** records every change to your resources and checks rules: “no public buckets”, “every disk is encrypted”. When something breaks a rule, a **runbook** can put it right by itself.',
        ],
        { add: 'cfg rem', focus: 's2 cfg rem s4', flow: '~s2>cfg>rem>s4', notes: 'cfg: Disk not encrypted' },
      ),
      hands(
        'Ten easy points',
        [
          '**Trusted Advisor** looks for idle servers, open ports and missing backups. **Compute Optimizer** says which servers are the wrong size. **AWS Health** warns about maintenance that touches you.',
          'Look at them once a month. Everyone finds something.',
        ],
        { add: 'adv', focus: 'you adv', flow: 'you>adv', notes: 'adv: 4 idle servers' },
      ),
      recap(
        'Care for the herd',
        'Treat servers as a group. Whatever you do twice by hand, turn into a runbook.',
        [
          'Session Manager instead of SSH',
          'Patch in windows, a few at a time',
          'Config checks rules all day',
          'Trusted Advisor finds quick wins',
        ],
        { flow: 'you>ssm>s1>s2, ~s2>cfg>rem>s4' },
      ),
    ],
    quiz: [
      ask(
        'How does Session Manager reach a server with no open ports?',
        'Through an agent that connects outwards',
        ['Through port 22', 'By phone', 'Through S3 only'],
        'The agent calls AWS, so nothing has to listen for incoming connections.',
      ),
      ask(
        'Which service tells you a bucket became public last night?',
        'AWS Config',
        ['EBS', 'Lightsail', 'CloudFront'],
        'It records changes and checks them against rules.',
      ),
      ask(
        'Why patch live servers a few at a time?',
        'So a bad update does not stop everything',
        ['To save disk space', 'AWS allows only two', 'It is cheaper'],
        'The rest keep serving while you see whether the first ones are fine.',
      ),
    ],
  }),
];
