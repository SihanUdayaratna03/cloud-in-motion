import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const builder = [
  lesson({
    slug: 'tools',
    title: 'Console, CLI, SDK',
    group: 'Start here',
    blurb: 'The three ways to tell AWS what to do, and why they are one.',
    learn: ['What happens when you click', 'How to use CloudShell', 'When to stop clicking'],
    plates: 'aws 9,-4 13x14 land AWS',
    nodes: `you person -11,3 neutral You
con browser:grid -4,-2 neutral Console
cli browser:code -4,3 neutral CLI
sdk tile:code -4,8 compute Your program
api gate 5,3 network AWS API
iam card:key 11,3 security IAM
ec2 server 17,0 compute EC2
s3 bucket 17,6 storage S3`,
    links: `you con via -8,3 -8,-2
you cli
you sdk via -8,3 -8,8
con api via 1,-2 1,3
cli api
sdk api via 1,8 1,3
api iam
iam ec2 via 14,3 14,0
iam s3 via 14,3 14,6`,
    steps: [
      idea(
        'Start in the console',
        [
          'The **console** is the AWS website. It is the best place to look around, because every option is on the screen.',
          'Before you create anything, check the **Region** in the top right corner. Many “missing” servers are simply in another Region.',
        ],
        { add: 'you con api aws ec2 s3 iam', flow: 'you>con>api>iam>ec2' },
      ),
      how(
        'Every click is an API call',
        [
          'Behind each button is a request to the **AWS API**: who is asking, which service, which action. IAM checks it, then the service does it.',
          'Nothing is special about the console. Anything it can do, a program can do too.',
        ],
        { focus: 'con api iam ec2', flow: 'con>api>iam>ec2>iam>api>con', notes: 'api: RunInstances | iam: Allowed?' },
      ),
      hands(
        'The same thing, typed',
        [
          'The **AWS CLI** sends the same requests from a terminal. You can repeat a command, save it, and share it.',
          'No installation needed to try it: **CloudShell** in the console’s top bar opens a terminal that is already signed in.',
        ],
        {
          add: 'cli',
          focus: 'you cli api',
          flow: 'you>cli>api>iam>s3',
          cmd: ['Ask who you are, then list your buckets', 'aws sts get-caller-identity\naws s3 ls'],
        },
      ),
      how(
        'The same thing, in code',
        [
          'An **SDK** is a library for Python, JavaScript, Java, Go and others. Your app uses it to save a file or send a message.',
          'Do not paste keys into the program. On your laptop, sign in with `aws login` or `aws sso login`. In AWS, use a role.',
        ],
        {
          add: 'sdk',
          focus: 'sdk api iam s3',
          flow: '~sdk>api>iam>s3*2',
          cmd: ['Save a file from Python', 'import boto3\ns3 = boto3.client("s3")\ns3.upload_file("beach.jpg", "my-photos", "beach.jpg")'],
        },
      ),
      watch(
        'Clicks are hard to repeat',
        [
          'You build something by hand in an hour. A month later you need it again, and nobody remembers the 40 clicks.',
          'Explore with the console. Anything that must last, describe in a file. That is **infrastructure as code**, and it has its own lesson.',
        ],
        { focus: 'you con', flow: '!you>con', notes: 'con: 40 clicks, no record' },
      ),
      recap(
        'One door, three handles',
        'Learn the console first, then the CLI. The ideas are the same.',
        [
          'Console, CLI and SDK all call the same API',
          'IAM checks every request the same way',
          'Check your Region first when something is missing',
          'CloudShell is a ready-made terminal',
        ],
        { flow: 'you>con>api>iam>ec2, you>cli>api>iam>s3, ~sdk>api' },
      ),
    ],
    quiz: [
      ask(
        'You created a server yesterday and today the console shows none. What do you check first?',
        'The selected Region',
        ['The bill', 'The password', 'The browser version'],
        'The console shows one Region at a time for most services.',
      ),
      ask(
        'What do the console, CLI and SDK have in common?',
        'They all call the AWS API',
        ['They all need Python', 'They all skip IAM', 'They all run on your laptop'],
        'They are different handles on the same door, so the same permissions apply.',
      ),
      ask(
        'What is CloudShell?',
        'A terminal in the browser that is already signed in',
        ['A database', 'A paid support plan', 'A kind of EC2 server you manage'],
        'It is handy for trying CLI commands without installing anything.',
      ),
    ],
  }),
  lesson({
    slug: 'storage-types',
    title: 'EBS, EFS, FSx: disks and shared folders',
    group: 'Servers and storage',
    blurb: 'Block, file and object storage, and how to choose in ten seconds.',
    learn: ['Three shapes of storage', 'Which disk type to pick', 'How to share files between servers'],
    plates: `a 0,-3 9x7 zone Zone A
b 0,6 9x6.5 zone Zone B`,
    nodes: `s1 server 3,0 compute Server 1
s2 server 3,9 compute Server 2
ebs disk 7,0 storage EBS
eb2 disk 7,9 storage EBS
efs bucket:folder 15,4.5 storage EFS shared folder
s3 bucket 22,4.5 storage S3
ins disk 3,-6 security Instance store
snap card:image 15,-3 storage Snapshot`,
    links: `s1 ebs
s2 eb2
s1 efs via 3,3 11,3 11,4.5
s2 efs via 3,6.8 11,6.8 11,4.5
s1 ins
ebs snap via 7,-3
efs s3 hold`,
    steps: [
      idea(
        'Three shapes of storage',
        [
          '**Block** storage is a raw disk for one server. **File** storage is a folder many servers open at once. **Object** storage is a place on the web where you put and get whole files.',
        ],
        {
          list: ['Block: **EBS**, a drive', 'File: **EFS** and **FSx**, a shared folder', 'Object: **S3**, a store of files'],
          plain: 'A desk drawer, a shared cupboard, and a warehouse with numbered boxes.',
          add: 's1 ebs a',
        },
      ),
      how(
        'EBS: one server’s drive',
        [
          'An EBS volume lives in one zone and usually attaches to one server there. Start with **gp3**: you set size and speed separately.',
          'Databases that need steady, very high speed use **io2**. Big sequential files, such as logs, can sit on cheaper **st1**.',
        ],
        { focus: 's1 ebs', flow: '~s1>ebs>s1*2', notes: 'ebs: gp3 by default' },
      ),
      how(
        'EFS: a folder for everyone',
        [
          'Two web servers in two zones need the same uploads. An EBS disk cannot stretch across zones. **EFS** can: it is a Linux file system that grows by itself.',
          'For Windows shares, or NetApp, Lustre and OpenZFS features, there is **FSx**.',
        ],
        { add: 's2 eb2 b efs', focus: 's1 s2 efs', flow: '~s1>efs>s1, ~s2>efs>s2', notes: 'efs: Same files, both zones' },
      ),
      watch(
        'The fastest disk forgets',
        [
          'Some servers have a disk inside the same machine, the **instance store**. It is extremely fast, and it is **empty again** after a stop or a hardware failure.',
          'Use it for temporary files. For everything else, take regular **snapshots** of EBS. They cover only what changed, and they can be copied to another Region.',
        ],
        {
          add: 'ins snap',
          drop: 's2 eb2 b efs',
          focus: 's1 ins ebs snap',
          flow: '!s1>ins, ~ebs>snap',
          notes: 'ins: Lost on stop | snap: Safe copy',
        },
      ),
      recap(
        'Drive, folder or store?',
        'Ask who needs the data and how they reach it.',
        [
          'One server needs a drive: EBS',
          'Many servers share files: EFS or FSx',
          'Apps and people fetch files over the web: S3',
          'Instance store is only for data you can lose',
        ],
        { add: 's2 eb2 b efs s3', flow: '~s1>efs, ~s2>efs, ~s1>ebs' },
      ),
    ],
    quiz: [
      ask(
        'Four Linux servers in two zones must read the same folder. What fits?',
        'EFS',
        ['One EBS volume', 'Instance store', 'A snapshot'],
        'EFS is a shared file system that works across zones.',
      ),
      ask(
        'What happens to an instance store when the server is stopped?',
        'Its data is lost',
        ['It is copied to S3', 'Nothing', 'It becomes an EBS volume'],
        'It is part of the physical machine, so it goes with it.',
      ),
      ask(
        'Which EBS type is the sensible default?',
        'gp3',
        ['io2', 'st1', 'sc1'],
        'gp3 suits most work, and you can raise its speed without making it bigger.',
      ),
    ],
  }),
  lesson({
    slug: 'caching',
    title: 'ElastiCache: remember the answer',
    group: 'Databases',
    blurb: 'Why the fastest query is the one you do not run.',
    learn: ['How cache-aside works', 'What to do about old answers', 'What happens when the cache is empty'],
    nodes: `u person -10,3 neutral Users
app server -3,3 compute App
c block:bolt 4,-2 database ElastiCache
db db 11,3 database Database
ttl card:clock 4,-7.5 ops Expiry
lb card:list 11,-5 integration Leaderboard`,
    links: `u app
app c via -3,-2
app db
ttl c
c lb via 8,-2 8,-5`,
    steps: [
      idea(
        'The same question, again',
        [
          'A shop’s front page asks the database for the ten best sellers. A thousand visitors, a thousand identical queries, one identical answer.',
          'The database gets tired doing work it has already done.',
        ],
        { add: 'u app db', flow: 'u>app>db>app>u*4', notes: 'db: Same question ×1,000' },
      ),
      how(
        'Keep the answer in memory',
        ['**ElastiCache** is a very fast store in memory. It runs Valkey, Redis OSS or Memcached. The usual pattern is **cache-aside**:'],
        {
          list: [
            'Ask the cache',
            'Found? Answer at once',
            'Not found? Ask the database',
            'Save the answer in the cache for the next visitor',
          ],
          add: 'c',
          flow: 'app>c>app*3, ~app>db>app',
          notes: 'c: Under a millisecond',
        },
      ),
      watch(
        'Old answers',
        [
          'A price changes in the database, but the cache still has yesterday’s. There are two cures, and you often use both.',
          'Give every entry an **expiry time**, so nothing stays wrong for long. And when your app changes something, delete its cached copy.',
        ],
        { add: 'ttl', focus: 'c ttl db app', flow: '~ttl>c', notes: 'c: Old price | db: New price | ttl: 60 seconds' },
      ),
      watch(
        'When the cache goes cold',
        [
          'The cache restarts, and all at once every request falls through to the database. That can take it down.',
          'Run a replica in another zone, spread out expiry times, and let only one request rebuild an entry while the others wait.',
        ],
        { drop: 'ttl', focus: 'app c db', down: 'c', flow: '!app>db*6', notes: 'db: Suddenly everyone' },
      ),
      how(
        'More than a cache',
        [
          'Valkey and Redis have ready-made structures: counters for rate limits, sorted sets for a game’s **leaderboard**, sessions shared between servers.',
          'In front of DynamoDB there is a special one, **DAX**, which needs almost no code changes.',
        ],
        { add: 'lb', focus: 'app c lb', flow: 'app>c>lb' },
      ),
      recap(
        'Cache what repeats',
        'Do not cache everything. Cache what is read often, changes rarely and is slow to compute.',
        [
          'Look in the cache first, then the database',
          'Set an expiry on everything',
          'Plan for the day the cache is empty',
          'Never keep the only copy of something in a cache',
        ],
        { flow: 'u>app>c>app>u*3, ~app>db' },
      ),
    ],
    quiz: [
      ask(
        'In cache-aside, what does the app do when the cache has no answer?',
        'Asks the database and saves the answer in the cache',
        ['Shows an error', 'Waits until the cache fills itself', 'Restarts the cache'],
        'The app fills the cache as it goes, so only the first visitor waits.',
      ),
      ask(
        'Users see an old price for a few minutes. What is the likely cause?',
        'A cached copy that has not expired',
        ['A broken security group', 'A full disk', 'A slow Region'],
        'Shorten the expiry, or delete the entry when the price changes.',
      ),
      ask(
        'Which data suits a cache best?',
        'A list read constantly that changes once an hour',
        ['The only copy of customer orders', 'A file nobody opens', 'Passwords in plain text'],
        'Many reads and few changes is what a cache is for.',
      ),
    ],
  }),
  lesson({
    slug: 'run-code',
    title: 'Beanstalk, Lightsail, Batch',
    group: 'Servers and storage',
    blurb: 'Between a bare server and a function there are easier roads.',
    learn: ['What Elastic Beanstalk sets up for you', 'When Lightsail is enough', 'How Batch runs a mountain of jobs'],
    plates: 'env 0,-4 14x14.5 zone Your environment',
    nodes: `you browser:code -8,3 neutral Your code
eb block:gear -2.5,3 compute Elastic Beanstalk
lb block:fork 4,3 network Load balancer
s1 server 10,-1 compute Server
s2 server 10,6 compute Server
ls server 20,-6 compute Lightsail
jobs queue 20,1 integration Batch queue
w1 container 27,-2 compute Job
w2 container 27,4 compute Job`,
    links: `you eb
eb lb
lb s1 via 7,3 7,-1
lb s2 via 7,3 7,6
jobs w1 via 24,1 24,-2
jobs w2 via 24,1 24,4`,
    steps: [
      idea(
        'You have code and no patience',
        [
          'A load balancer, a scaling group, security groups, deployments: building that by hand takes a day. Sometimes you only want the app online.',
        ],
        { add: 'you', plain: 'You can cook, order in, or eat a ready meal. Knowing how to cook does not mean you must do it every night.' },
      ),
      how(
        'Elastic Beanstalk builds the usual setup',
        [
          'You upload code. Beanstalk creates the servers, load balancer, scaling and monitoring, and runs your app on them.',
          'You pay nothing extra for Beanstalk itself, only for what it creates. And it is all yours: you can open every piece and change it.',
        ],
        {
          add: 'eb lb s1 s2 env',
          flow: '~you>eb>lb>s1, ~eb>lb>s2',
          cmd: ['From your project folder', 'eb init\neb create shop-live\neb deploy'],
        },
      ),
      idea(
        'Lightsail: one price, one box',
        [
          '**Lightsail** is a small server with disk, traffic and a fixed monthly price. It suits a blog, a portfolio or a first WordPress site.',
          'When you outgrow it, you move to EC2 with a snapshot.',
        ],
        { add: 'ls', focus: 'ls', notes: 'ls: Fixed monthly price' },
      ),
      how(
        'Batch: thousands of jobs',
        [
          'Render 5,000 video frames, or test a formula on a million rows. **AWS Batch** takes jobs from a queue, starts enough computers, and removes them at the end.',
          'Jobs that can restart run happily on cheap Spot capacity.',
        ],
        { add: 'jobs w1 w2', focus: 'jobs w1 w2', flow: '~jobs>w1*3, ~jobs>w2*3', notes: 'jobs: 5,000 waiting' },
      ),
      watch(
        'Easy does not mean hands-off',
        [
          'Beanstalk still runs on servers in your account. Platform updates, sizes and costs are your concern, and terminating the environment is what stops the bill.',
          'You may read about **App Runner** in older guides. It no longer accepts new customers. For containers without servers, use ECS on Fargate.',
        ],
        { focus: 'eb lb s1 s2', notes: 's1: Still billed as EC2' },
      ),
      recap(
        'Pick the least work that fits',
        'Start simple. You can always move to more control later.',
        [
          'Beanstalk: a normal web app, set up for you',
          'Lightsail: small and predictable',
          'Batch: many jobs, then nothing',
          'Lambda, ECS and EC2 have their own lessons',
        ],
        { flow: '~you>eb>lb>s1, ~jobs>w1' },
      ),
    ],
    quiz: [
      ask(
        'What do you pay for Elastic Beanstalk itself?',
        'Nothing, only for the resources it creates',
        ['A fixed monthly fee', 'A fee for each deployment', 'A share of your income'],
        'The servers, load balancer and storage it creates are billed as usual.',
      ),
      ask(
        'A small blog needs a predictable monthly price. What fits?',
        'Lightsail',
        ['Batch', 'Redshift', 'EKS'],
        'Lightsail bundles server, disk and traffic at one price.',
      ),
      ask(
        'You must process 10,000 files overnight and then stop. What fits?',
        'AWS Batch',
        ['A server that runs all year', 'Route 53', 'Lightsail'],
        'Batch starts capacity for the queue and removes it when the queue is empty.',
      ),
    ],
  }),
  lesson({
    slug: 'api-gateway',
    title: 'API Gateway',
    group: 'Reaching users',
    blurb: 'A front desk for your APIs: checks, limits, versions.',
    learn: ['What a gateway does before your code runs', 'HTTP, REST or WebSocket', 'How throttling saves you'],
    plates: 'be 9,-4 12x14 plain Your services',
    nodes: `app browser -9,-1 neutral Web app
par browser:code -9,6 neutral Partner
gw gate 1,2.5 network API Gateway
auth card:key 1,-4 security Authorizer
f1 tile:lambda 13,-1 compute Orders
f2 container 13,3 compute Products
f3 server 13,7.5 compute Old system
db db 18.5,-1 database DynamoDB`,
    links: `app gw via -4,-1 -4,2.5
par gw via -4,6 -4,2.5
auth gw
gw f1 via 6,2.5 6,-1
gw f2 via 6,2.5 6,3
gw f3 via 6,2.5 6,7.5
f1 db`,
    steps: [
      idea(
        'One address, many services',
        [
          'Orders run on Lambda, products in containers, prices on an old server. Your app should not have to know that.',
          '**API Gateway** gives them one address and sends `/orders` here and `/products` there.',
        ],
        {
          add: '*',
          drop: 'auth par',
          flow: 'app>gw>f1, app>gw>f2, app>gw>f3',
          plain: 'A hotel reception. Guests ask one person, who knows which room to call.',
        },
      ),
      how(
        'Checks at the door',
        [
          'Who is calling? The gateway can verify a login token from Cognito, an IAM signature, or ask your own **authorizer** function.',
          'Requests without a valid token never reach your code, so you do not pay to refuse them there.',
        ],
        { add: 'auth par', focus: 'app par gw auth', flow: '!par>gw@.7, app>gw>f1', notes: 'auth: Token valid?' },
      ),
      how(
        'Limits protect everyone',
        [
          'A partner’s script goes wrong and sends 5,000 requests a second. With **throttling**, the gateway answers `429 Too Many Requests` and your database never notices.',
        ],
        { focus: 'par gw db f1', flow: '!par>gw@.8*6, app>gw>f1>db', notes: 'gw: 100 a second each' },
      ),
      idea('Three kinds', ['Choose once, at the start:'], {
        list: [
          '**HTTP API**: cheaper and faster, right for most',
          '**REST API**: more features, such as API keys, usage plans and caching',
          '**WebSocket API**: stays open both ways, for chat and live scores',
        ],
        focus: 'gw',
      }),
      watch(
        'The clock at the desk',
        [
          'HTTP APIs wait 30 seconds at most, and REST APIs 29 seconds unless you raise the limit. Long work belongs in a queue: accept the job, answer “started”, and let the client ask later.',
          'If you prefer GraphQL, one query for exactly the fields you need, look at **AppSync**.',
        ],
        { focus: 'app gw f3', flow: '!app>gw>f3@.8', notes: 'f3: Needs 2 minutes' },
      ),
      recap(
        'Keep the boring work out of your code',
        'Login checks, limits, routing and logs are the same for every API. Let the gateway do them.',
        [
          'One address in front of many services',
          'Bad requests stop at the gateway',
          'HTTP API is the default choice',
          'Long jobs go to a queue',
        ],
        { flow: 'app>gw>f1>db*2, app>gw>f2' },
      ),
    ],
    quiz: [
      ask(
        'A client sends far too many requests. What does throttling do?',
        'Refuses the extra ones with a 429',
        ['Deletes the client', 'Starts more databases', 'Slows every client equally'],
        'The client should wait and retry. Your backend stays calm.',
      ),
      ask(
        'Which type suits a live chat?',
        'WebSocket API',
        ['HTTP API', 'REST API', 'None'],
        'It keeps a connection open so the server can speak first.',
      ),
      ask(
        'Why check the login at the gateway?',
        'Bad requests stop before your code runs',
        ['It makes tokens longer', 'Lambda cannot read tokens', 'It is required for S3'],
        'You save work and have the check in one place.',
      ),
    ],
  }),
  lesson({
    slug: 'cognito',
    title: 'Cognito: logins for your users',
    group: 'Reaching users',
    blurb: 'Sign-up, sign-in and forgotten passwords, without storing one yourself.',
    learn: ['User pools and tokens', 'How “Sign in with Google” fits', 'The difference from IAM'],
    nodes: `u person -10,3 neutral Customer
app browser -4,3 neutral Your app
pool gate:user 3,-2 security User pool
goo browser 10,-2 neutral Google
api gate 3,7 network Your API
fn tile:lambda 10,7 compute Function
tok card:key -4,-3.5 security Token
s3 bucket 17,7 storage Their files`,
    links: `u app
app pool via -4,0 3,0
pool goo
app api via -4,7
api fn
tok app
fn s3`,
    steps: [
      idea(
        'Do not build a login',
        [
          'A login looks like one table and one form. Then come hashing, reset emails, stolen passwords, phone codes and lockouts.',
          '**Cognito** does all of that for the people who use **your app**. IAM is for people and programs that use **AWS**.',
        ],
        { add: 'u app pool', flow: 'u>app>pool>app' },
      ),
      how(
        'Tokens instead of passwords',
        [
          'The user signs in to the **user pool**, and your app gets a signed **token** (a JWT) that says who they are and when it ends.',
          'Your app shows the token with every request. Nobody sends the password again.',
        ],
        { add: 'tok', focus: 'app pool tok', flow: 'app>pool>app, ~tok>app', notes: 'tok: Nimal, valid 1 hour' },
      ),
      how(
        'The API checks it',
        ['API Gateway can check the token’s signature by itself. A changed or expired token is refused before your function runs.'],
        { add: 'api fn', focus: 'app api fn', flow: 'app>api>fn>api>app' },
      ),
      how(
        'Sign in with Google',
        [
          'A pool can trust other providers: Google, Apple, or a company’s own directory. Cognito talks to them, and your app still receives the same kind of token.',
        ],
        { add: 'goo', focus: 'u app pool goo', flow: 'app>pool>goo>pool>app' },
      ),
      watch(
        'A token is not a permission',
        [
          'The token proves this is Nimal. It does not mean Nimal may read Kamala’s invoice. **Your code** must check that the thing asked for belongs to the person asking.',
          'This mistake is among the most common security holes on the web.',
        ],
        { add: 's3', focus: 'fn s3 api', flow: '!fn>s3@.6', notes: 's3: Kamala’s, not Nimal’s' },
      ),
      recap(
        'Prove it once, show it often',
        'Leave the password to a service built for it.',
        [
          'User pools sign people in and give out tokens',
          'Tokens are signed and expire',
          'Google, Apple and company logins plug in',
          'Your code still decides who may see what',
        ],
        { add: 's3', flow: 'u>app>api>fn>s3, ~app>pool' },
      ),
    ],
    quiz: [
      ask(
        'Who is Cognito for?',
        'The customers of your app',
        ['Administrators of your AWS account', 'EC2 servers', 'AWS support staff'],
        'Administrators and servers use IAM. App users use Cognito.',
      ),
      ask(
        'What does the app send with each request after sign-in?',
        'A signed token',
        ['The password', 'The user’s email in plain text', 'Nothing'],
        'The token proves identity without repeating the password.',
      ),
      ask(
        'A signed-in user changes the ID in the address and sees someone else’s order. What is missing?',
        'A check in your code that the order is theirs',
        ['A longer token', 'A second Region', 'HTTPS'],
        'Knowing who someone is does not decide what they may see.',
      ),
    ],
  }),
  lesson({
    slug: 'infrastructure-as-code',
    title: 'CloudFormation and CDK',
    group: 'Building and shipping',
    blurb: 'Write your setup down, and build it again with one command.',
    learn: ['What a template and a stack are', 'How to see a change before it happens', 'Template, CDK or Terraform'],
    plates: 'stack 8,-3 12x13.5 plain Stack: shop',
    nodes: `file card:doc -8,3 ops Template
git browser:code -8,-3 neutral Git
cfn block:gear 1,3 ops CloudFormation
vpc gate 12,0 network VPC
srv server 12,6 compute Servers
db db 17,3 database Database
cdk tile:code -8,9 integration CDK code
hand person 17,-6 neutral Someone`,
    links: `git file
file cfn
cdk file
cfn vpc via 5,3 5,0
cfn srv via 5,3 5,6
vpc db via 17,0
srv db via 17,6
hand db via 17,-3 hold`,
    steps: [
      idea(
        'A recipe for your cloud',
        [
          'Write down what you want: one network, two servers, one database. **CloudFormation** reads the file and builds it, in the right order.',
          'The file is a **template**. What it builds is a **stack**.',
        ],
        { add: 'file cfn', plain: 'A recipe card. Anyone can cook the same dish, and you can see what changed since last week.' },
      ),
      how(
        'Build it, twice',
        [
          'Use the same template for test and for live and they are truly alike. Delete the stack and everything it made goes away, which also ends the cost.',
        ],
        {
          add: 'stack vpc srv db',
          flow: '~file>cfn>vpc, ~file>cfn>srv',
          cmd: [
            'A bucket, complete',
            'Resources:\n  Photos:\n    Type: AWS::S3::Bucket\n    Properties:\n      VersioningConfiguration:\n        Status: Enabled',
          ],
        },
      ),
      how(
        'Look before you leap',
        [
          'Changed the file? Ask for a **change set** first. It lists what will be added, changed, or **replaced**.',
          'Read the word “replacement” twice. For a database it can mean a new, empty one.',
        ],
        { focus: 'file cfn db', flow: '~file>cfn', notes: 'cfn: Replace: Database!' },
      ),
      idea(
        'Or write it in a real language',
        [
          'Templates get long. With the **CDK** you write TypeScript, Python or Java, with loops and functions, and it produces the template for you.',
          '**Terraform** and OpenTofu do the same job for many clouds with their own language. The habit matters more than the tool.',
        ],
        {
          add: 'cdk',
          focus: 'cdk file cfn',
          flow: '~cdk>file>cfn',
          cmd: ['The same bucket with CDK (TypeScript)', 'new s3.Bucket(this, "Photos", {\n  versioned: true,\n});'],
        },
      ),
      watch(
        'Then somebody clicks',
        [
          'Someone fixes a setting by hand at midnight. Now the file and reality disagree. That is **drift**, and the next deployment may undo the fix.',
          'Keep the file in Git, change things only through it, and run drift detection now and then.',
        ],
        { add: 'git hand hand-db', drop: 'cdk', focus: 'hand db file git', flow: '!hand>db', notes: 'db: Not what the file says' },
      ),
      recap(
        'If it is not in the file, it does not exist',
        'From here on, every serious AWS project starts with a file.',
        [
          'A template describes, a stack is the result',
          'Check the change set before you apply',
          'CDK and Terraform are other ways to write it',
          'No changes by hand',
        ],
        { add: 'cdk', drop: 'hand', flow: '~git>file>cfn>vpc, ~cfn>srv' },
      ),
    ],
    quiz: [
      ask(
        'A change set says a database will be “replaced”. What should you think?',
        'The data may be lost, so stop and check',
        ['It will be faster', 'Nothing will change', 'It is only a new name'],
        'Replacement creates a new resource and deletes the old one.',
      ),
      ask(
        'What is drift?',
        'Real settings no longer match the template',
        ['A slow network', 'Moving to another Region', 'A failed login'],
        'It usually comes from changes made by hand.',
      ),
      ask(
        'What does the CDK produce?',
        'A CloudFormation template',
        ['A Docker image', 'A bill', 'A database backup'],
        'You write code, and it becomes a template that CloudFormation deploys.',
      ),
    ],
  }),
  lesson({
    slug: 'cicd',
    title: 'Pipelines: from commit to live',
    group: 'Building and shipping',
    blurb: 'Test, build and release by machine, a little at a time.',
    learn: ['The stages of a pipeline', 'Blue/green and canary releases', 'How GitHub deploys without a stored key'],
    plates: 'pipe 0,0 17.5x6.5 plain CodePipeline',
    nodes: `git browser:code -7,3 neutral GitHub
bld block:gear 3,3 ops Build
tst block:check 8.5,3 ops Test
dep block:play 14,3 ops Deploy
v1 server 22,-1 compute Version 1
v2 server 22,7 compute Version 2
u person 29,3 neutral Users
rol card:key -1,-4 security Role
al tile:bell 22,-6 security Alarm`,
    links: `git bld
bld tst
tst dep
dep v1 via 18.5,3 18.5,-1
dep v2 via 18.5,3 18.5,7
u v1 via 25.5,3 25.5,-1
u v2 via 25.5,3 25.5,7
rol bld via 3,-4
al v1`,
    steps: [
      idea(
        'Friday, 17:55',
        [
          'Releasing by hand means a list of steps, a nervous person, and a mistake now and then. So people release rarely, and each release is huge and risky.',
          'A **pipeline** makes it boring. Every commit takes the same road.',
        ],
        { add: 'git v1 u', flow: 'u>v1>u*2' },
      ),
      how(
        'Build, test, deploy',
        [
          '**CodeBuild** compiles and tests. **CodeDeploy** puts it on EC2, ECS or Lambda. **CodePipeline** runs the stages in order and stops at the first failure.',
          'Many teams use GitHub Actions for the same steps. The idea does not change.',
        ],
        { add: 'pipe bld tst dep', flow: '~git>bld>tst>dep>v1', notes: 'tst: Fails? Stop here' },
      ),
      how(
        'Two versions side by side',
        [
          'In a **blue/green** release the new version starts next to the old one. When it is healthy, traffic switches over. Trouble? Switch back.',
          'A **canary** sends 10% of users first and waits. If an alarm rings, it rolls back by itself.',
        ],
        { add: 'v2 al', focus: 'v1 v2 u al dep', flow: 'u>v1*5, ~u>v2', notes: 'v1: 90% | v2: 10%' },
      ),
      watch(
        'Do not store the crown jewels',
        [
          'An access key saved in GitHub works forever, for anyone who finds it. Use **OIDC** instead: AWS trusts your repository, and each run gets a role for a few minutes.',
        ],
        { add: 'rol', focus: 'git bld rol', flow: '~rol>bld', notes: 'rol: Valid for minutes' },
      ),
      watch(
        'The database goes along',
        [
          'Rolling back code is easy. Rolling back a deleted column is not. Change the database in small steps that work with **both** versions: add the new column, use it, and remove the old one a release later.',
        ],
        { drop: 'rol al', focus: 'v1 v2 dep', flow: 'u>v1, u>v2' },
      ),
      recap(
        'Small, often, automatic',
        'A release should be so ordinary that nobody notices it.',
        [
          'Every commit is built and tested the same way',
          'Blue/green switches, canary tries a few users first',
          'Use short-lived roles, not stored keys',
          'Database changes must suit old and new code',
        ],
        { add: 'rol al', flow: '~git>bld>tst>dep>v2, u>v1*2, u>v2' },
      ),
    ],
    quiz: [
      ask(
        'What is a canary release?',
        'A few users get the new version first',
        ['A release without tests', 'A release at night', 'Two databases'],
        'If something is wrong, only a few notice, and it rolls back.',
      ),
      ask(
        'How should GitHub Actions sign in to AWS?',
        'With OIDC and a short-lived role',
        ['With the root password', 'With an access key in the code', 'It cannot'],
        'Nothing permanent is stored, so nothing permanent can leak.',
      ),
      ask(
        'Tests fail in the pipeline. What happens?',
        'It stops and nothing is released',
        ['It releases anyway', 'It deletes the code', 'It skips to deploy'],
        'A stage must succeed before the next one starts.',
      ),
    ],
  }),
];
