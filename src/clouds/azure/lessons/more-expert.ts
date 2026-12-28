import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const expert = [
  lesson({
    slug: 'defender-sentinel',
    title: 'Defender for Cloud and Sentinel',
    group: 'Security at scale',
    blurb: 'Closing the doors you forgot, and noticing who came through one.',
    learn: ['What Secure Score measures', 'How Sentinel joins the dots', 'Answering without waking anyone'],
    plates: 'env -2,-3 10x14 land Your resources',
    nodes: `bad person -13,4 security Attacker
ddos card:shield -7,-1.4 security DDoS Protection
waf gate -7,4 security WAF
vm server 1,0 compute VM
st bucket 5,0 storage Storage
sql db 1,7 database Azure SQL
id card:users 5,7 security Accounts
def card:check 13,-1 security Defender for Cloud
sen tile:eye 13,6 security Sentinel
inc card:bell 20,6 security Incident
you person 26,6 neutral Analyst
pb block:bolt 20,13 integration Playbook`,
    links: `bad waf
ddos waf
waf vm via -2.8,4 -2.8,0
vm st
sql id
st def via 9,0 9,-1
id sen via 9,7 9,6
def sen
sen inc
inc you
inc pb
pb id via 5,13`,
    steps: [
      how(
        'Stop the crude attacks',
        [
          'Azure filters floods against its own network for everyone. **DDoS Protection** adds tuning and help for your public addresses. The **WAF** on Front Door or Application Gateway drops malicious web requests.',
        ],
        { add: 'bad ddos waf env vm', flow: '!bad>waf@.9*4' },
      ),
      how(
        'Find your open windows',
        [
          '**Defender for Cloud** compares your setup with good practice and gives a **Secure Score**. Public storage, disks without encryption, admins without MFA: a list, with the biggest risks first.',
          'The basic part is free. Paid plans also watch servers, databases and containers for attacks.',
        ],
        { add: 'st sql id def', focus: 'st def vm sql', flow: '~vm>st>def', notes: 'def: Score 62%. Fix 3 first' },
      ),
      how(
        'Join the dots',
        [
          'One failed login is nothing. One failed login, then a success from another country, then 40 GB leaving storage: that is a break-in.',
          '**Microsoft Sentinel** collects events from Azure, Microsoft 365, firewalls and other clouds, and its rules connect them into one **incident**.',
        ],
        { add: 'sen inc', focus: 'def id sen inc', flow: '~def>sen>inc, ~sql>id>sen', notes: 'inc: 3 signs, 1 story' },
      ),
      how(
        'Answer in seconds',
        [
          'A **playbook**, built with Logic Apps, reacts by itself: block the account, isolate the VM, write to the team, open a ticket. The analyst then looks at a calm situation.',
        ],
        { add: 'you pb', focus: 'inc pb id you', flow: 'inc>pb>id, ~inc>you', notes: 'id: Account blocked' },
      ),
      watch(
        'Costs and noise',
        [
          'Sentinel bills by the amount of data. Send what helps to find attacks, not every debug line; keep the rest in a cheap tier.',
          'And tune. If analysts close 200 false alarms a day, they will close the real one too.',
        ],
        { focus: 'sen inc you', notes: 'sen: 200 alarms, 1 real' },
      ),
      recap(
        'Prevent, detect, respond',
        'Tools help. A practised team with a phone list helps more.',
        [
          'WAF and DDoS Protection at the edge',
          'Defender for Cloud finds weak settings',
          'Sentinel turns events into incidents',
          'Playbooks answer within seconds',
        ],
        { flow: '!bad>waf@.9*3, ~def>sen>inc>you, inc>pb>id' },
      ),
    ],
    quiz: [
      ask(
        'Which tool gives you a list of weak settings to fix?',
        'Defender for Cloud',
        ['Sentinel', 'Front Door', 'Azure DNS'],
        'It checks configuration and ranks the risks.',
      ),
      ask(
        'Why connect several small signals?',
        'Together they can show an attack that each alone does not',
        ['To fill the disk', 'It is required by DNS', 'To slow attackers down'],
        'That is the work of a system like Sentinel.',
      ),
      ask(
        'What is a playbook?',
        'An automatic answer to an incident',
        ['A list of passwords', 'A type of VM', 'A training course'],
        'It runs steps such as blocking an account at once.',
      ),
    ],
  }),
  lesson({
    slug: 'streaming',
    title: 'Event Hubs and Stream Analytics',
    group: 'Data at scale',
    blurb: 'A river of readings, and questions asked while it flows.',
    learn: ['Partitions and consumer groups', 'Windows over time', 'Keeping your place'],
    plates: 'eh -3,-4 8x15 zone Event Hub',
    nodes: `van browser:map -10,3 neutral 5,000 vans
p0 queue 1,-1.4 integration Partition 0
p1 queue 1,3 integration Partition 1
p2 queue 1,7.4 integration Partition 2
asa tile:pulse 10,-1.4 compute Stream Analytics
fn tile:bolt 10,3.8 compute Function
cap bucket 10,9 storage Capture
map browser:chart 17,-1.4 neutral Live board
al tile:bell 17,3.8 security Too warm!
chk card:tag 4,13 ops Checkpoint`,
    links: `van p0 via -6,3 -6,-1.4
van p1
van p2 via -6,3 -6,7.4
p0 asa
p1 fn via 6,3 6,3.8
p2 cap via 6,7.4 6,9
asa map
fn al
chk p2 via 1,13`,
    steps: [
      idea(
        'Five thousand cold vans',
        [
          'Each van reports its place and temperature every five seconds. That is 1,000 events a second, day and night. A normal queue or database would choke or cost a fortune.',
          '**Event Hubs** is made to swallow such rivers.',
        ],
        { add: 'van eh p1', flow: '~van>p1*6' },
      ),
      how(
        'Side by side, in order',
        [
          'The river is split into **partitions**. All events of one van go to the same one, so they stay in order. More partitions allow more readers at once.',
          'Choose the number with room to grow. On the Standard tier you cannot change it later.',
        ],
        { add: 'p0 p2', flow: '~van>p0*2, ~van>p1*2, ~van>p2*2', notes: 'p0: Van 17, in order' },
      ),
      how(
        'Several readers, one river',
        [
          'The live board, the alarm and the archive each read everything, as separate **consumer groups**. Nothing is removed when it is read: events stay for a day, or longer if you pay.',
          '**Capture** writes the river to storage without code.',
        ],
        { add: 'fn cap al', focus: 'p0 p1 p2 fn cap al', flow: '~p1>fn>al, ~p2>cap', notes: 'al: Van 88: 9 °C' },
      ),
      hands(
        'Ask while it flows',
        ['**Stream Analytics** speaks SQL with time in it. A **tumbling window** cuts the river into equal pieces.'],
        {
          add: 'asa map',
          focus: 'p0 asa map',
          flow: '~p0>asa>map*2',
          cmd: [
            'Average per van, every five minutes',
            'SELECT VanId, AVG(Temp) AS AvgTemp\nINTO board\nFROM vans TIMESTAMP BY ReadAt\nGROUP BY VanId, TumblingWindow(minute, 5)',
          ],
        },
      ),
      watch(
        'Late, twice, and where was I?',
        [
          'A van in a tunnel sends old readings later, so use the time **in** the event, not the time of arrival. A reader notes its place in a **checkpoint**; after a crash it repeats the last few events.',
          'Many teams now send streams into **Microsoft Fabric** for analysis. And if you know Kafka: Event Hubs understands Kafka clients.',
        ],
        { add: 'chk', focus: 'chk p2', flow: '~chk>p2', notes: 'chk: Read up to 48,211' },
      ),
      recap(
        'Do you really need seconds?',
        'If nobody acts within the hour, files once an hour are simpler and cheaper.',
        [
          'Partitions give order and speed',
          'Consumer groups read independently',
          'Windows make sums over time',
          'Checkpoints remember your place',
        ],
        { flow: '~van>p0>asa>map*2, ~van>p1>fn>al, ~van>p2>cap' },
      ),
    ],
    quiz: [
      ask(
        'How do you keep the events of one van in order?',
        'Send them all to the same partition',
        ['Send them twice', 'Use one consumer group', 'Sort them at night'],
        'Order is guaranteed inside a partition.',
      ),
      ask(
        'The alarm and the archive must both read everything. How?',
        'Each gets its own consumer group',
        ['They take turns', 'The archive asks the alarm', 'Two Event Hubs with half each'],
        'Groups read at their own pace without disturbing each other.',
      ),
      ask(
        'What is a tumbling window?',
        'A fixed piece of time, one after another',
        ['A broken screen', 'A type of partition', 'An alert rule'],
        'Each event falls into exactly one window.',
      ),
    ],
  }),
  lesson({
    slug: 'data-lake',
    title: 'Data Lake, Data Factory, Purview',
    group: 'Data at scale',
    blurb: 'Bronze, silver, gold: from messy files to numbers you trust.',
    learn: ['What makes storage a lake', 'Moving data on a schedule', 'Knowing where a number came from'],
    plates: 'lk -2,-1 20x8.6 private Data Lake Storage',
    nodes: `sap server -10,-1 neutral SAP
csv card:table -10,3.4 neutral Partner files
web browser:chart -10,8 neutral Web clicks
b bucket 2,3.4 storage Bronze
s bucket 8.4,3.4 storage Silver
g bucket 14.6,3.4 storage Gold
adf block:route -4,-7.4 integration Data Factory
dbx tile:bolt 8.4,-7.4 compute Databricks
bi browser:chart 23,3.4 neutral Power BI
pur card:map 14.6,12.4 security Purview`,
    links: `sap b via -5.6,-1 -5.6,3.4
csv b
web b via -5.6,8 -5.6,3.4
adf sap via -10,-7.4
b s
s g
dbx s
g bi
pur g
adf dbx`,
    steps: [
      idea(
        'A lake is storage with folders',
        [
          '**Data Lake Storage** is Blob Storage with one switch on: a real folder tree, with rights on each folder. Cheap, huge, and every analysis tool can read it.',
        ],
        { add: 'lk b sap csv web', flow: '~sap>b, ~csv>b, ~web>b' },
      ),
      how(
        'Three metals',
        [
          '**Bronze** is exactly what arrived. **Silver** is cleaned and joined. **Gold** is ready for people: small tables with clear names.',
          'Something wrong in gold? Repair the step and build again from bronze.',
        ],
        {
          add: 's g',
          focus: 'b s g',
          flow: '~b>s>g*2',
          plain: 'Flour, dough, bread. You keep the flour in case a loaf goes wrong.',
          notes: 'b: As it came | s: Clean | g: Ready',
        },
      ),
      how(
        'The conveyor belt',
        [
          '**Data Factory** copies from more than a hundred sources and runs steps in order: every night at 2, first SAP, then the partner files, then the cleaning. If one fails, it tries again and tells you.',
        ],
        { add: 'adf', focus: 'adf sap b', flow: '~adf>sap>b*2', notes: 'adf: Every night, 02:00' },
      ),
      how(
        'The kneading machine',
        [
          'Cleaning a billion rows needs many computers together: **Spark**, in **Azure Databricks** or Microsoft Fabric. Write the result as **Delta** tables, which allow updates and remember earlier versions.',
        ],
        {
          add: 'dbx',
          focus: 'dbx b s g',
          flow: '~dbx>s>g',
          cmd: [
            'Cleaning with Spark',
            '(spark.read.json("bronze/orders")\n  .dropDuplicates(["order_id"])\n  .filter("total > 0")\n  .write.format("delta")\n  .mode("overwrite")\n  .save("silver/orders"))',
          ],
        },
      ),
      watch(
        'Where does this number come from?',
        [
          'The boss asks why revenue differs in two reports. **Microsoft Purview** keeps a catalog: which tables exist, who owns them, where personal data hides, and which path a number took.',
        ],
        { add: 'pur bi', focus: 'pur g bi', flow: '~g>bi, ~pur>g', notes: 'pur: From SAP, step 4' },
      ),
      recap(
        'Trust is the product',
        'A lake nobody trusts is a swamp. Names, owners and tests matter more than tools.',
        ['Folders and rights make a lake', 'Bronze, silver, gold', 'Data Factory moves, Spark cleans', 'Purview knows the origin'],
        { flow: '~sap>b>s>g>bi*3, ~csv>b' },
      ),
    ],
    quiz: [
      ask(
        'Why keep the bronze layer unchanged?',
        'So everything can be rebuilt from the original',
        ['It is the prettiest', 'Power BI needs it', 'It is encrypted twice'],
        'If a cleaning rule was wrong, you start again from the source.',
      ),
      ask(
        'What does Data Factory do?',
        'Moves data and runs steps on a schedule',
        ['Draws charts', 'Stores passwords', 'Trains models'],
        'It is the conveyor belt between systems.',
      ),
      ask(
        'Two reports show different revenue. Which tool helps to find out why?',
        'Purview',
        ['Bastion', 'Event Grid', 'Azure DNS'],
        'It shows the path each number took.',
      ),
    ],
  }),
  lesson({
    slug: 'warehouse',
    title: 'Fabric, Synapse, Data Explorer',
    group: 'Data at scale',
    blurb: 'One place for engineers, analysts and the people who only want the chart.',
    learn: ['What OneLake changes', 'Star schema in five minutes', 'Choosing between three engines'],
    plates: `fab -6,-4 18x15.4 plain Microsoft Fabric
ol -4.6,4.6 15x5.6 private OneLake`,
    nodes: `lh bucket -1,7.4 storage Lakehouse tables
f db 7,7.4 database Sales facts
sp tile:bolt -3,-0.6 compute Spark
wh tile:table 3,-0.6 compute Warehouse
kq tile:clock 9,-0.6 compute Real-time
bi browser:chart 18,0 neutral Power BI
u person 24,0 neutral Everyone
dim card:tag 15.6,7.4 integration Date, shop, product
cap card:coin -12,1 ops Capacity
adx db:search 17,-8 database Data Explorer`,
    links: `sp lh via -3,7.4
wh lh via 3,4 -1,4
wh f via 3,4 7,4
kq f via 9,7.4
f dim
wh kq
kq bi via 13,-0.6 13,0
bi u
cap sp
adx kq via 9,-8`,
    steps: [
      idea(
        'Everyone had their own copy',
        [
          'Engineers copy data to a lake, analysts copy it to a warehouse, a manager copies it to Excel. Three copies, three truths.',
          '**Microsoft Fabric** puts them on one store, **OneLake**: one copy, many tools.',
        ],
        { add: 'fab ol lh sp wh', flow: '~sp>lh, ~wh>lh' },
      ),
      how(
        'Facts and dimensions',
        [
          'Reports get simple when data has the shape of a star. In the middle the **facts**: every sale, with numbers. Around it the **dimensions**: date, shop, product, with names.',
          '“Sales by city and month” is then two small joins.',
        ],
        {
          add: 'f dim',
          focus: 'f dim wh',
          flow: '~wh>f>dim',
          cmd: [
            'A star query',
            'SELECT s.City, d.Month, SUM(f.Amount)\nFROM FactSales f\nJOIN DimShop s ON s.ShopKey = f.ShopKey\nJOIN DimDate d ON d.DateKey = f.DateKey\nGROUP BY s.City, d.Month',
          ],
        },
      ),
      how(
        'Charts that stay fresh',
        [
          '**Power BI** reads OneLake directly, without an import that is old by lunchtime. Build one **semantic model** where “profit” is defined once, and let all reports use it.',
        ],
        { add: 'bi u kq', focus: 'wh kq bi u', flow: 'u>bi>kq>wh, ~wh>f' },
      ),
      idea('Three engines', ['Choose by the kind of question:'], {
        list: [
          '**Spark**: big transformations, in Python',
          '**Warehouse**: reports, in SQL',
          '**Real-Time Intelligence** or **Azure Data Explorer**: logs and sensors by time, in KQL',
        ],
        add: 'adx',
        focus: 'sp wh kq adx',
        flow: '~adx>kq',
      }),
      watch(
        'One capacity for all',
        [
          'In Fabric you buy a **capacity** that everybody shares. One wild query can slow the whole company. Watch the metrics, pause it at night, and separate test from live.',
          '**Azure Synapse** still runs, but Microsoft now puts its work into Fabric. Start new projects there.',
        ],
        { add: 'cap', focus: 'cap sp wh kq', notes: 'cap: 94% used at 09:00' },
      ),
      recap(
        'One truth, many windows',
        'Agree on definitions first. No engine can fix two meanings of “customer”.',
        ['OneLake keeps one copy', 'Star schemas keep reports simple', 'Spark, SQL or KQL, by question', 'Watch the shared capacity'],
        { flow: '~sp>lh, ~wh>f>dim, u>bi>kq' },
      ),
    ],
    quiz: [
      ask(
        'What belongs in a fact table?',
        'Each sale with its numbers',
        ['The names of cities', 'The company’s history', 'Passwords'],
        'Facts are events you can add up. Names go into dimensions.',
      ),
      ask(
        'You search billions of log lines by time. Which engine?',
        'Real-Time Intelligence or Data Explorer',
        ['The warehouse', 'Azure SQL Basic', 'Excel'],
        'They are built for time and text, and speak KQL.',
      ),
      ask(
        'What is the point of OneLake?',
        'One copy of the data for all tools',
        ['A lake for each team', 'Faster internet', 'Free storage'],
        'No more copies that disagree.',
      ),
    ],
  }),
  lesson({
    slug: 'choose-database',
    title: 'Choosing a database on Azure',
    group: 'Data at scale',
    blurb: 'Six questions that lead to a sensible answer.',
    learn: ['Letting the questions decide', 'PostgreSQL or SQL Server', 'When one database is enough'],
    nodes: `app browser:code -11,3 compute Your app
q1 card:search -5,3 ops Joins, reports?
q2 card:globe 1,3 ops Users worldwide?
q3 card:clock 7,3 ops Only by time?
q4 card:cube 13,3 ops Old MongoDB?
sql db -5,-4 database Azure SQL
pg db -5,10 database PostgreSQL
cos db:globe 1,-4 database Cosmos DB
adx db:search 7,10 database Data Explorer
doc db 13,-4 database DocumentDB
tab card:table 13,10 storage Table Storage
srch tile:search 19,3 database AI Search`,
    links: `app q1
q1 q2
q2 q3
q3 q4
q1 sql
q1 pg
q2 cos
q3 adx
q4 doc
q4 tab
q4 srch`,
    steps: [
      idea(
        'Do not start with the product',
        [
          'Write down the five most frequent questions your app will ask. “Show an order.” “All orders of a customer.” “Sales by month.” The answers choose the database.',
        ],
        { add: 'app q1', flow: 'app>q1' },
      ),
      how(
        'Joins and reports? SQL',
        [
          '**Azure SQL** or **Azure Database for PostgreSQL**. Both are excellent. Take SQL Server if your team and tools live in Microsoft’s world, PostgreSQL if you like open source and its many extensions.',
          'If you are unsure, this is your answer.',
        ],
        { add: 'sql pg', focus: 'q1 sql pg', flow: 'app>q1>sql, app>q1>pg', notes: 'pg: Text search and vectors too' },
      ),
      how(
        'Everywhere, by key? Cosmos DB',
        [
          'Users on three continents, simple lookups, and an answer in milliseconds. That is what **Cosmos DB** is for. It is a poor choice for reports with many joins.',
        ],
        { add: 'q2 cos', focus: 'q2 cos', flow: 'app>q1>q2>cos' },
      ),
      how(
        'Special shapes',
        [
          'Billions of readings by time: **Data Explorer**. A MongoDB application to move: **Azure DocumentDB**. Simple rows for very little money: **Table Storage**. Searching text and documents: **Azure AI Search**, always as a second copy.',
        ],
        { add: 'q3 q4 adx doc tab srch', focus: 'q3 q4 adx doc tab srch', flow: 'q3>adx, q4>doc, q4>tab, q4>srch' },
      ),
      watch(
        'One more database is one more duty',
        [
          'Backups, updates, rights, alarms, and someone who understands it at three in the morning. Begin with one. Measure. Add a second when you can say what it will fix.',
        ],
        { focus: 'sql pg app q1', notes: 'sql: Enough for years' },
      ),
      recap(
        'Questions first',
        'The best database is the one your team can run on a bad day.',
        [
          'List your most frequent questions',
          'SQL when unsure',
          'Cosmos DB for worldwide lookups',
          'Special stores only for special shapes',
        ],
        { flow: 'app>q1>sql*2, app>q1>q2>cos' },
      ),
    ],
    quiz: [
      ask(
        'You are unsure and the app has customers, orders and reports. What do you take?',
        'Azure SQL or PostgreSQL',
        ['Data Explorer', 'Table Storage', 'Event Hubs'],
        'Related data and changing questions suit SQL.',
      ),
      ask(
        'What decides the choice of a database?',
        'The questions your app asks',
        ['The newest announcement', 'The logo', 'The file size of the installer'],
        'How you read matters more than what you store.',
      ),
      ask(
        'What is AI Search in this picture?',
        'A second copy made for searching',
        ['The main database', 'A backup', 'A firewall'],
        'The truth stays in your main database.',
      ),
    ],
  }),
  lesson({
    slug: 'global-apps',
    title: 'Apps in several regions',
    group: 'Architecture',
    blurb: 'Closer to people, safer from disaster, and harder than it looks.',
    learn: ['Stamps instead of one big app', 'What must exist only once', 'Failing over without regret'],
    plates: `r1 2,-8 13x7.4 land Southeast Asia
r2 2,2 13x7.4 land West Europe`,
    nodes: `a person -14,-4.4 neutral User in Galle
b person -14,5.6 neutral User in Paris
fd globe -6,0.6 network Front Door
w1 browser:code 5,-4.6 compute Stamp 1
c1 db 11,-4.6 database Cosmos DB
w2 browser:code 5,5.4 compute Stamp 2
c2 db 11,5.4 database Cosmos DB
sql db 21,-4.6 database SQL primary
sq2 db 21,5.4 database SQL secondary
hl card:pulse -6,9 ops Health model`,
    links: `a fd via -14,0.6
b fd via -14,0.6
fd w1 via -0.6,0.6 -0.6,-4.6
fd w2 via -0.6,0.6 -0.6,5.4
w1 c1
w2 c2
c1 c2
c1 sql
sql sq2
hl fd`,
    steps: [
      idea(
        'Copy a whole stamp',
        [
          'Do not stretch one app over the world. Build a complete small unit, a **stamp**: web, cache, queue, storage. Then build the same stamp again elsewhere, from the same Bicep file.',
          'A broken stamp hurts only its own users.',
        ],
        { add: 'a b fd r1 w1 c1 r2 w2 c2', flow: 'a>fd>w1>c1, b>fd>w2>c2' },
      ),
      how(
        'One entrance',
        [
          '**Front Door** sends each person to the nearest healthy stamp. Tell it the truth: `/health` must check whether the stamp can really work, not only whether it breathes.',
        ],
        { add: 'hl', focus: 'hl fd w1 w2', down: 'w1', flow: 'a>fd>w2, !fd>w1@.7', notes: 'hl: Stamp 1 cannot reach its data' },
      ),
      how(
        'Data that lives twice',
        [
          '**Cosmos DB** can accept writes in every region. If two people change the same item, the last one wins unless you write your own rule. Avoid the fight: give each user a home region.',
        ],
        { focus: 'c1 c2 w1 w2', flow: '~c1>c2>c1', notes: 'c1: Name: Anna | c2: Name: Ann' },
      ),
      how(
        'Data with one master',
        [
          '**Azure SQL** writes in one place. A **failover group** keeps a copy in the other region and one address that points to the master.',
          'The copy is a little behind. If you force the switch, the last seconds may be lost. Decide beforehand who may do that.',
        ],
        { add: 'sql sq2', focus: 'sql sq2', down: 'sql', flow: '~sql>sq2', notes: 'sq2: 3 seconds may be missing' },
      ),
      watch(
        'Is it worth it?',
        [
          'Twice the cost, more than twice the thinking. Three zones in one region already reach 99.99% for many services.',
          'Take the second region if the law, the distance or the damage of a long outage demands it. Then practise the switch twice a year.',
        ],
        { focus: 'w1 w2 fd', notes: 'w2: Practised in March' },
      ),
      recap(
        'Repeatable, separate, rehearsed',
        'The first region is engineering. The second one is discipline.',
        [
          'Stamps are complete and identical',
          'Front Door follows honest health checks',
          'Cosmos DB writes anywhere, SQL in one place',
          'A switch you never tried does not exist',
        ],
        { flow: 'a>fd>w1>c1, b>fd>w2>c2, ~c1>c2, ~sql>sq2' },
      ),
    ],
    quiz: [
      ask(
        'What is a deployment stamp?',
        'A complete copy of the app that works by itself',
        ['A postage mark', 'A backup file', 'A single VM'],
        'You add capacity or regions by adding stamps.',
      ),
      ask(
        'What can you lose when you force a SQL failover?',
        'The last few seconds of changes',
        ['All data', 'The region’s name', 'Nothing, ever'],
        'The copy is a moment behind the master.',
      ),
      ask(
        'When is one region with three zones enough?',
        'For most apps',
        ['Never', 'Only for tests', 'Only without a database'],
        'It covers the loss of a building at a fraction of the effort.',
      ),
    ],
  }),
  lesson({
    slug: 'disaster-recovery',
    title: 'Backup and Site Recovery',
    group: 'Architecture',
    blurb: 'What you can lose, how fast you return, and proof that it works.',
    learn: ['RPO and RTO with an example', 'Backups that ransomware cannot delete', 'Moving a whole site'],
    plates: `m -7,-4 13x14 land Central India
s 13,-4 13x14 land South India`,
    nodes: `vm server -4,-1 compute VM
db db 2,-1 database Azure SQL
vlt card:lock 2,6 security Backup vault
fil bucket -4,6 storage Files
asr block:copy 9,-1 integration Site Recovery
vm2 server 17,-1 compute Replica
gv card:lock 17,6 security Copy of the vault
net gate 22.4,-1 network Prepared network
rans person -13,2 security Ransomware
clk card:clock 9,-9 ops Recovery plan`,
    links: `vm db
fil vlt
db vlt
vm asr via -4,-4.8 9,-4.8
asr vm2
vlt gv
vm2 net
rans vm via -8.4,2 -8.4,-1
clk asr`,
    steps: [
      idea(
        'Tuesday, 11:20',
        [
          'The last backup ran at midnight, and now everything is gone. You lose 11 hours of work: that is the **RPO** talking. You are open again on Wednesday at 15:00: that is the **RTO**.',
          'Ask each department what they can bear. Payroll and the lunch menu will not say the same.',
        ],
        { add: 'm vm db fil', notes: 'db: Last backup: 00:00' },
      ),
      how(
        'Azure Backup',
        [
          'One **vault** collects backups of VMs, databases in VMs, disks, file shares and blobs. A policy says how often and for how long. PaaS databases such as Azure SQL also back themselves up.',
        ],
        { add: 'vlt', focus: 'vm db fil vlt', flow: '~db>vlt, ~fil>vlt', notes: 'vlt: Daily, kept 90 days' },
      ),
      watch(
        'They come for the backups',
        [
          'Attackers delete backups first, then lock your data. Make the vault **immutable**, keep **soft delete** on, and ask for a second person’s approval (**multi-user authorization**) for dangerous actions.',
        ],
        { add: 'rans', focus: 'rans vm vlt', down: 'vm db', flow: '!rans>vm', notes: 'vlt: Delete? Needs two people' },
      ),
      how(
        'A whole site moves',
        [
          '**Site Recovery** copies running VMs to another region all the time. A **recovery plan** says what starts first: database, then app, then web.',
          'Restoring from backup takes hours. This takes minutes.',
        ],
        { add: 's asr vm2 net clk', focus: 'vm asr vm2 net clk', flow: '~vm>asr>vm2*3, ~clk>asr', notes: 'clk: 1 data, 2 app, 3 web' },
      ),
      hands(
        'Prove it',
        [
          'A **test failover** starts the copies in a separate network. Nothing live is touched. Log in, place a test order, write down the time. Then delete the test.',
        ],
        { add: 'gv', focus: 'vm2 net asr', flow: 'asr>vm2>net', notes: 'net: Running after 14 minutes' },
      ),
      recap(
        'Hope is not a plan',
        'The result of a good test is a number and a list of three things to improve.',
        [
          'RPO: lost data. RTO: lost time',
          'Backups for mistakes, replicas for disasters',
          'Immutable vaults survive attackers',
          'Test, time, improve',
        ],
        { flow: '~db>vlt>gv, ~vm>asr>vm2' },
      ),
    ],
    quiz: [
      ask(
        'Backups run every 4 hours. What is your RPO?',
        'About 4 hours',
        ['4 minutes', '4 days', 'Zero'],
        'At worst you lose everything since the last one.',
      ),
      ask(
        'A file was deleted by mistake last week. Which helps?',
        'A backup',
        ['Site Recovery', 'A second zone', 'Front Door'],
        'Replicas copy the deletion at once. A backup remembers.',
      ),
      ask(
        'What does a test failover do to the live system?',
        'Nothing',
        ['It stops it', 'It deletes the disks', 'It changes DNS'],
        'It runs in a separate network, so you can do it on a workday.',
      ),
    ],
  }),
  lesson({
    slug: 'migration',
    title: 'Moving to Azure',
    group: 'Architecture',
    blurb: 'Discover, decide, move, and switch off the old one.',
    learn: ['What Azure Migrate finds', 'Which path fits which system', 'Closing the old data centre'],
    plates: `old -12,-3 11x15 plain Old data centre
new 9,-3 14x15 land Azure`,
    nodes: `a1 server -9,0 neutral Shop
a2 server -4,0 neutral Fax gateway
d1 db -9,5 neutral SQL Server 2014
f1 bucket -9,9.6 neutral 200 TB of files
mig card:search 3,-7 ops Azure Migrate
rep block:copy 3,0 integration Replication
dms block:route 3,5 integration Database Migration
box container:play 3,9.6 storage Data Box
app browser:code 13,0 compute App Service
mi server 13,5 database Managed Instance
bl bucket 13,9.6 storage Blob Storage
avs building 19,0 compute VMware Solution`,
    links: `mig a2 via -4,-7
a1 a2
a2 rep
rep app
d1 dms
dms mi
f1 box
box bl
app mi
app avs`,
    steps: [
      idea(
        'What do we even have?',
        [
          '**Azure Migrate** looks at your servers for a few weeks: how busy they are, what talks to what, what they would cost on Azure.',
          'It always finds surprises. That fax gateway, for instance, still gets one fax a month, from the tax office.',
        ],
        { add: 'old a1 a2 d1 f1 mig', flow: '~mig>a2', notes: 'a2: One fax a month' },
      ),
      idea(
        'One word for each system',
        [
          'Switch off, move as it is, improve a little, rebuild, or replace with a product. Do not rebuild everything: you would still be at it in five years.',
        ],
        {
          list: [
            '**Retire**: the fax gateway, once you have asked',
            '**Rehost**: to a VM, unchanged',
            '**Replatform**: the shop to App Service',
            '**Rebuild**: only what earns money',
            '**Replace**: mail to Microsoft 365',
          ],
        },
      ),
      how(
        'Servers and VMware',
        [
          'Migrate copies a server while it runs, lets you test the copy, and switches in a short window. Hundreds of VMware machines and no time? **Azure VMware Solution** runs VMware itself in Azure, and they move almost unchanged.',
        ],
        { add: 'new rep app avs', focus: 'a1 a2 rep app avs', flow: '~a1>a2>rep>app' },
      ),
      how(
        'Databases and mountains of files',
        [
          'The database keeps running while changes are copied. **Managed Instance** is often the smoothest home for an old SQL Server.',
          '200 TB over a slow line takes months. **Data Box** is a sealed device that Microsoft ships: fill it, send it back.',
        ],
        { add: 'dms mi box bl', focus: 'd1 dms mi f1 box bl', flow: '~d1>dms>mi*2, ~f1>box>bl', notes: 'box: By truck' },
      ),
      watch(
        'The last 10%',
        [
          'Savings start when the old data centre **closes**. Until then you pay twice. Set a date, and give someone the job of finishing.',
          'Right after the move, make VMs smaller: they were sized for the busiest day of 2016.',
        ],
        { focus: 'a1 a2 d1 f1', down: 'a1 a2 d1 f1', notes: 'a1: Off on 31 March' },
      ),
      recap(
        'Move, then improve',
        'Good migrations are a little dull. Small waves, the same checklist each time.',
        ['Discover before you decide', 'Most systems move with small changes', 'Copy while running, switch quickly', 'Close the old place'],
        { flow: '~a2>rep>app, ~d1>dms>mi, ~f1>box>bl' },
      ),
    ],
    quiz: [
      ask(
        'Two hundred VMware machines must leave the building in three months. What is realistic?',
        'Azure VMware Solution',
        ['Rebuild all as functions', 'Type them in again', 'Wait'],
        'They move nearly unchanged, and you improve them later.',
      ),
      ask(
        'When does a migration begin to save money?',
        'When the old data centre is switched off',
        ['On the first day', 'When the contract is signed', 'Never'],
        'Until then both are running.',
      ),
      ask(
        '150 TB must move and the line is slow. What helps?',
        'Data Box',
        ['Email', 'A longer cable', 'Azure DNS'],
        'Sometimes a truck has more bandwidth than the internet.',
      ),
    ],
  }),
  lesson({
    slug: 'machine-learning',
    title: 'Azure Machine Learning',
    group: 'AI',
    blurb: 'Training your own model, and looking after it for years.',
    learn: ['Features, training, testing', 'Letting AutoML try', 'MLOps without the hype'],
    plates: 'ws -4,-3 22x12.6 plain Machine Learning workspace',
    nodes: `d db -11,3 database Customer data
pre tile:gear -1,3 compute Prepare
tr block:chip 5,-0.4 compute Train
aut block:grid 5,6.4 compute AutoML
reg card:cube 11,3 storage Model registry
ep server 15.6,3 compute Endpoint
app browser:grid 23,3 neutral Call centre
mon card:chart 15.6,12.6 ops Monitoring
fair card:users 5,13 security Fairness check`,
    links: `d pre
pre tr via 2,3 2,-0.4
pre aut via 2,3 2,6.4
tr reg via 8.4,-0.4 8.4,3
aut reg via 8.4,6.4 8.4,3
reg ep
ep app
ep mon
mon d via -11,12.6
fair aut`,
    steps: [
      idea(
        'Who will cancel next month?',
        [
          'You have three years of customers, and know who left. A model can find the pattern and give each current customer a **score**.',
          'First try a simple rule: “no order for 60 days”. If the model does not beat it, keep the rule.',
        ],
        { add: 'd', notes: 'd: 80,000 customers, 6,000 left' },
      ),
      how(
        'Prepare, train, test',
        [
          'Turn raw data into useful columns, called **features**. Train on 80% of the customers. Then test on the 20% the model has **never seen**.',
          'A model that is perfect on training data has probably learned it by heart.',
        ],
        { add: 'ws pre tr reg', flow: '~d>pre>tr>reg', notes: 'tr: Seen: 99%. Unseen: 81%' },
      ),
      how(
        'Let it try a hundred ways',
        [
          '**Automated ML** tries many methods and settings and shows a ranking. It is a very good start and often a good end.',
          'Every model goes into the **registry** with its number, data and result. Otherwise, in a year, nobody knows which one is live.',
        ],
        { add: 'aut', focus: 'pre aut reg', flow: '~pre>aut>reg*3', notes: 'reg: Version 12' },
      ),
      how(
        'Where does the answer go?',
        [
          'A score is worth nothing until someone acts. Give the call centre a list each morning (**batch endpoint**), or answer while the customer is on the phone (**online endpoint**).',
          'Batch costs a few minutes a day. Online runs all the time.',
        ],
        { add: 'ep app', focus: 'reg ep app', flow: '~reg>ep>app' },
      ),
      watch(
        'It ages, and it can be unfair',
        [
          'Customers change, prices change, the model does not. **Monitor** and train again. And check groups: does it treat older people or one district worse? The Responsible AI dashboard shows it.',
        ],
        { add: 'mon fair', focus: 'ep mon fair aut', flow: '~ep>mon>d, ~fair>aut', notes: 'mon: 81% → 73%' },
      ),
      recap(
        'A model is a product',
        'Someone must own it, feed it and be allowed to switch it off.',
        ['Compare with a simple rule', 'Judge it on data it has not seen', 'Register every version', 'Monitor, retrain, check fairness'],
        { flow: '~d>pre>aut>reg>ep>app, ~ep>mon>d' },
      ),
    ],
    quiz: [
      ask(
        '99% right on training data, 62% on new data. What happened?',
        'It memorised instead of learning',
        ['It is a great model', 'The computer was too fast', 'The data was encrypted'],
        'This is called overfitting. Only unseen data counts.',
      ),
      ask(
        'The call centre works through a list each morning. Which endpoint?',
        'Batch',
        ['Online with a GPU', 'None can do that', 'A chat bot'],
        'Nobody waits for an immediate answer, so batch is cheaper.',
      ),
      ask(
        'What do you compare a first model with?',
        'A simple rule',
        ['Nothing', 'A model from another country', 'The weather'],
        'If the rule is as good, it is easier to run and explain.',
      ),
    ],
  }),
  lesson({
    slug: 'ai-foundry',
    title: 'Microsoft Foundry: AI apps and agents',
    group: 'AI',
    blurb: 'From one prompt to an assistant you would let near customers.',
    learn: ['Models, deployments, tokens', 'Grounding with your own documents', 'Agents, and how to keep them safe'],
    plates: 'fd -2,-4 15x15 plain Foundry project',
    nodes: `u person -14,3 neutral Customer
app browser -8,3 neutral Shop assistant
ag tile:gear 1,3 integration Agent
m block:chip 8,-1 compute Model
saf card:shield 1,-8 security Content safety
sr db:search 8,7 database AI Search
docs bucket 15,7 storage Handbook, FAQ
t1 tile:bolt 18,-1 compute Order status
t2 tile:coin 18,-6 compute Refund
hum person 25,-6 neutral Employee
ev card:check 1,13 ops Evaluation`,
    links: `u app
app ag
ag m via 4.6,3 4.6,-1
ag sr via 4.6,3 4.6,7
docs sr
saf ag
m t1
m t2 via 13,-1 13,-6
hum t2
ev ag`,
    steps: [
      idea(
        'Rent a model',
        [
          '**Microsoft Foundry** is the place for AI on Azure (you may know it as Azure AI Foundry or Azure AI Studio). Pick a **model** from the catalog, from OpenAI and many others, and make a **deployment**: your own named access to it.',
          'You pay by **token**, roughly three quarters of an English word.',
        ],
        { add: 'u app ag fd m', flow: 'u>app>ag>m>ag>app>u' },
      ),
      how(
        'Tell it who it is',
        [
          'The **system message** sets role, tone and borders: “You help customers of our shop. If you do not know, say so.”',
          'Good instructions are cheaper than a bigger model. Try the small model first.',
        ],
        {
          focus: 'ag m',
          flow: 'ag>m',
          cmd: [
            'A system message',
            'You help customers of Shop.lk.\nAnswer only from the documents given.\nIf the answer is not there, say you\ndo not know and offer a person.',
          ],
        },
      ),
      how(
        'Give it your documents',
        [
          'The model does not know your return policy, and will happily **make one up**. **Azure AI Search** finds matching passages in your documents, and the model answers from those, with a link. This is **RAG**.',
          'Bad documents give bad answers. Tidy them first.',
        ],
        { add: 'sr docs', focus: 'ag sr docs m', flow: '~docs>sr>ag>m', notes: 'sr: Page 14: 30 days' },
      ),
      how(
        'Let it do things',
        [
          'An **agent** can use tools: check an order, start a refund. **Foundry Agent Service** runs it and records each step.',
          'Reading may be automatic. Anything with money needs limits, the customer’s own identity, and a person above a certain sum.',
        ],
        { add: 't1 t2 hum', focus: 'ag m t1 t2 hum', flow: 'ag>m>t1, !m>t2@.7, ~hum>t2', notes: 't2: Over 50 dollars: ask' },
      ),
      watch(
        'Test it like software',
        [
          'Collect 100 real questions with good answers. Run them after every change: correct? grounded in the documents? polite? That is **evaluation**.',
          '**Guardrails** block harmful content and many tricks, such as hidden commands in a document. They reduce the risk, they do not remove it.',
        ],
        { add: 'ev saf', focus: 'ev ag saf', flow: '~ev>ag, ~saf>ag', notes: 'ev: 88 of 100. Was 91!' },
      ),
      recap(
        'Small model, good documents, hard limits',
        'The demo takes a day. Making it dependable takes the rest of the project.',
        [
          'A deployment is your access to a model',
          'RAG answers from your documents',
          'Agents act, so set borders',
          'Measure after every change',
        ],
        { flow: 'u>app>ag>m>t1, ~docs>sr>ag' },
      ),
    ],
    quiz: [
      ask(
        'The assistant invents a return policy. What is the best cure?',
        'Ground it in your documents with AI Search',
        ['A larger font', 'Fewer users', 'A longer password'],
        'It answers from passages it was given and can link to them.',
      ),
      ask(
        'You changed the instructions. How do you know it got better?',
        'Run the same set of test questions again',
        ['Ask it', 'Try one question', 'Wait for complaints'],
        'Only the same questions show a real difference.',
      ),
      ask(
        'What is a deployment in Foundry?',
        'Your named access to a model',
        ['A server you must patch', 'A document', 'A user account'],
        'Your app calls the deployment by its name.',
      ),
    ],
  }),
  lesson({
    slug: 'iot',
    title: 'IoT Hub, IoT Edge, Azure Local',
    group: 'Architecture',
    blurb: 'Machines that talk, clever boxes on site, and Azure in your own room.',
    learn: ['Two-way talk with devices', 'Enrolling thousands at once', 'Running Azure without leaving home'],
    plates: `farm -15,-4 13x15 public Tea estate
az 6,-3 14x13 land Azure`,
    nodes: `s1 tile:chip -12,-1 neutral Soil sensor
s2 tile:chip -12,3.4 neutral Weather mast
pmp tile:gear -12,8 neutral Water pump
edg server -6,3.4 compute IoT Edge
hub gate 1.6,3.4 integration IoT Hub
dps card:key 1.6,-5.4 security Device provisioning
rt block:fork 9,3.4 integration Routing
eh queue 16,0 integration Live stream
bl bucket 16,6.8 storage History
tw card:copy 9,-7 ops Device twin
loc building -7,-9 compute Azure Local`,
    links: `s1 edg via -9,-1 -9,3.4
s2 edg
edg pmp via -6,8
edg hub
dps hub
hub rt
rt eh via 12,3.4 12,0
rt bl via 12,3.4 12,6.8
hub tw via 4,3.4 4,-7
loc hub via -7,-6.6 1.6,-6.6 hold`,
    steps: [
      idea(
        'A conversation, not a delivery',
        [
          'Sensors on a tea estate send moisture. But you also want to say something back: “open the pump”. **Event Hubs** only receives. **IoT Hub** talks in both directions and knows every device by name.',
        ],
        { add: 'farm s1 s2 pmp edg hub', flow: '~s1>edg>hub, hub>edg>pmp' },
      ),
      how(
        'Ten thousand new devices',
        [
          'Nobody types in ten thousand names. The **Device Provisioning Service** greets each new device, checks the certificate it got in the factory, and sends it to the right hub.',
        ],
        { add: 'dps', focus: 'dps hub edg', flow: '~dps>hub', notes: 'dps: Certificate fine. Hub: Asia' },
      ),
      how(
        'A twin that remembers',
        [
          'The mast is asleep, and you want a reading every ten minutes instead of every hour. Write it in its **device twin**. When it wakes up it reads the wish and reports what it did.',
          '**Routing** sends messages on: live ones to a stream, all of them to storage.',
        ],
        {
          add: 'az tw rt eh bl',
          focus: 'hub tw rt eh bl',
          flow: '~hub>rt>eh, ~hub>rt>bl, ~hub>tw',
          notes: 'tw: Wanted: 10 min. Is: 60 min',
        },
      ),
      how(
        'Clever on site',
        [
          'The connection drops each time it rains, which is exactly when it matters. **IoT Edge** runs containers, even an AI model, on a small box on the estate. It decides alone and reports later.',
        ],
        { focus: 's1 s2 edg pmp', drop: 'edg-hub', flow: 's1>edg>pmp', notes: 'edg: No internet, still watering' },
      ),
      how(
        'Azure in your own room',
        [
          'Some data may not leave the building. **Azure Local** (once called Azure Stack HCI) runs VMs and Kubernetes on certified hardware at your place, managed from the portal through Azure Arc.',
          '**IoT Central**, a ready-made portal for devices, will be retired in 2029. Do not start with it.',
        ],
        { add: 'loc edg-hub loc-hub', focus: 'loc hub', flow: '~loc>hub' },
      ),
      recap(
        'Near for speed, far for memory',
        'Ask what must still work when the line is cut. Put that on site.',
        [
          'IoT Hub talks both ways',
          'Provisioning enrols devices by itself',
          'Twins carry wishes to sleeping devices',
          'Edge and Azure Local keep work at home',
        ],
        { flow: '~s1>edg>hub>rt>eh, ~s2>edg, hub>edg>pmp' },
      ),
    ],
    quiz: [
      ask(
        'You must send commands back to devices. Which service?',
        'IoT Hub',
        ['Event Hubs', 'Blob Storage', 'Azure DNS'],
        'Event Hubs only takes data in.',
      ),
      ask(
        'A device is asleep. How do you change its setting?',
        'Write the wish into its device twin',
        ['Drive there', 'Delete it', 'Send an email'],
        'It reads the twin when it wakes up.',
      ),
      ask(
        'The line fails often. Where should urgent decisions be made?',
        'On site, with IoT Edge',
        ['In a distant region', 'In Cosmos DB', 'In the invoice'],
        'The box keeps working and reports afterwards.',
      ),
    ],
  }),
  lesson({
    slug: 'well-architected',
    title: 'Thinking like an architect',
    group: 'Architecture',
    blurb: 'Five pillars, honest trade-offs, and drawings that people understand.',
    learn: ['The five pillars on Azure', 'Adding up availability', 'Writing decisions down'],
    plates: 'sys -4,-1 17x8.6 land Your system',
    nodes: `rel card:retry -12,-4 storage Reliability
sec card:shield -12,1.4 security Security
cos card:coin -12,6.8 ops Cost
opx card:gear -12,12.2 ops Operations
per card:bolt -5,12.2 compute Performance
gw block:fork -1,3 network Gateway
app browser:code 4,3 compute App
db db 9.4,3 database Database
adr card:doc 18,-1 integration Decision log
team person 18,6 neutral Team`,
    links: `rel gw via -7,-4 -7,3
sec gw via -7,1.4 -7,3
cos gw via -7,6.8 -7,3
opx per
per gw via -5,9.4 -1,9.4
gw app
app db
db team via 14,3 14,6
team adr`,
    steps: [
      idea(
        'Five questions, every time',
        [
          'Microsoft’s **Well-Architected Framework** has five pillars. An architect walks around the system and looks at it from each side.',
        ],
        {
          add: '*',
          drop: 'adr team',
          list: [
            '**Reliability**: does it survive a bad day?',
            '**Security**: who can do harm?',
            '**Cost**: does the money bring something?',
            '**Operations**: can a tired person run it?',
            '**Performance**: does it keep up when it grows?',
          ],
        },
      ),
      how(
        'Do the sums',
        [
          'Three parts in a row, each promised at 99.9%. If one fails, everything stands still. Together: 0.999 × 0.999 × 0.999 = **99.7%**, about two hours a month.',
          'Every extra part **in the row** makes it worse. Two copies **side by side** make it better.',
        ],
        { focus: 'gw app db', flow: 'gw>app>db', notes: 'gw: 99.9% | app: 99.9% | db: 99.9%' },
      ),
      watch(
        'You are always giving something up',
        [
          'A second region: more reliability, double cost. A cache: more speed, sometimes old data. Strict security: slower work.',
          'Whoever says “this has only advantages” has not finished thinking.',
        ],
        { focus: 'rel cos gw', notes: 'rel: Second region | cos: +90%' },
      ),
      how(
        'Write down why',
        [
          'An **architecture decision record** is half a page: the situation, what we chose, what we rejected, what it costs us. Keep it with the code.',
          'In two years somebody asks “why on earth did they…?” and finds the answer.',
        ],
        {
          add: 'adr team',
          focus: 'adr team',
          flow: '~team>adr',
          cmd: [
            'ADR 014',
            '# Use one region, three zones\nStatus: accepted, 2026-12-28\nWhy: 40 minutes down a year is fine.\nRejected: two regions, +90% cost.\nLook again: when we sell in Europe.',
          ],
        },
      ),
      hands(
        'Your next hour',
        [
          'Take one system. Draw it in ten boxes. Go through the five questions and write down three risks. The **Azure Well-Architected Review** on the web guides you.',
          'This is the end of the Azure lessons. Now build something small, break it, and explain it to a friend.',
        ],
        { focus: 'team app', notes: 'team: Three risks, one fixed' },
      ),
      recap(
        'Good enough, for good reasons',
        'Services will change names again. This way of thinking will not.',
        ['Five pillars, one system', 'Parts in a row multiply the risk', 'Name what you give up', 'Write decisions down'],
        { flow: 'rel>gw>app>db, ~team>adr' },
      ),
    ],
    quiz: [
      ask(
        'Two services in a row, each at 99%. What is the total?',
        'About 98%',
        ['99%', '100%', 'About 50%'],
        '0.99 × 0.99 is 0.9801. Both must work at the same time.',
      ),
      ask(
        'What belongs in a decision record?',
        'What you chose, why, and what you rejected',
        ['Only the final drawing', 'The passwords', 'The names of all users'],
        'The reasons are what people need later.',
      ),
      ask(
        'How do you raise availability?',
        'Run copies side by side',
        ['Add more parts in a row', 'Hide the errors', 'Use longer names'],
        'One copy can fail while the other works.',
      ),
    ],
  }),
];
