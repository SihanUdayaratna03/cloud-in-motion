<p align="center">
  <a href="https://cloud-in-motion.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.webp">
      <img src="docs/images/banner-light.webp" width="100%" alt="Cloud in Motion. One person opens an app that is drawn twice: on AWS to the left and on Azure to the right.">
    </picture>
  </a>
</p>

<p align="center">
  A free site that teaches AWS and Azure from zero to industry level.<br>
  66 animated lessons, in English and Sinhala, with no account and nothing to install.
</p>

<p align="center">
  <a href="https://cloud-in-motion.vercel.app/aws"><img src="docs/images/learn-aws.png" height="52" alt="Learn AWS"></a>
  <a href="https://cloud-in-motion.vercel.app/azure"><img src="docs/images/learn-azure.png" height="52" alt="Learn Azure"></a>
  <a href="https://cloud-in-motion.vercel.app/?lang=si"><img src="docs/images/learn-sinhala.png" height="52" alt="සිංහලෙන් ඉගෙන ගන්න"></a>
</p>

## Watch it work, one step at a time

Each lesson is a small model of the real thing. Press **Next** and the picture changes: a server stops answering, two more start, the traffic finds another way. The text beside it says what happened and why, in plain words.

<a href="https://cloud-in-motion.vercel.app/aws/learn/scaling/1"><img src="docs/images/lesson.gif" width="100%" alt="A lesson on load balancing. One server stops answering, traffic moves to the other, and an Auto Scaling group adds two more."></a>

## Then break it yourself

In the [playground](https://cloud-in-motion.vercel.app/azure/playground) you build a web app, send it traffic and pull something out. Here one server is too small for 1,000 requests a second. With a load balancer, four servers, a second zone and a standby database, a whole zone can fail and users do not notice.

<a href="https://cloud-in-motion.vercel.app/azure/playground"><img src="docs/images/playground.gif" width="100%" alt="The playground on Azure. Servers, a load balancer, a second zone and a standby database are added, then a zone fails and every request is still answered."></a>

## What else is inside

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://cloud-in-motion.vercel.app/azure/notes"><img src="docs/images/notes.webp" alt="Notes on what each Azure service does"></a><br>
      <b>Notes first.</b> What each of 105 services does, when to use it, and its name on the other cloud.
    </td>
    <td width="50%" valign="top">
      <a href="https://cloud-in-motion.vercel.app/compare"><img src="docs/images/compare.webp" alt="A table that compares AWS and Azure"></a><br>
      <b>Both clouds side by side.</b> The same idea, two names, and what catches people out when they switch.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://cloud-in-motion.vercel.app/aws/practice"><img src="docs/images/practice.webp" alt="A practice question with the reason behind the answer"></a><br>
      <b>Practice.</b> Three questions for every lesson, each with the reason behind the answer.
    </td>
    <td width="50%" valign="top">
      <a href="https://cloud-in-motion.vercel.app/aws"><img src="docs/images/dark.webp" alt="The AWS map in the dark theme"></a><br>
      <b>A map of each cloud.</b> Every object on it opens a lesson. There is a light and a dark theme.
    </td>
  </tr>
</table>

## Design a real system

Twenty [design scenarios](https://cloud-in-motion.vercel.app/aws/scenarios), ten for each cloud, from a bakery’s website to exam results for a whole country, hospital records that ransomware cannot touch, and payments that survive the loss of a whole region. Each one is a brief from a customer: what they need, what went wrong last year, and what the rules say. You build the design on a 3D board drawn like the lessons: load balancers go in a public subnet, servers and databases in the private subnets of one zone or both, and the rest at the edge, among the services the cloud runs for you, or across the account. Traffic starts to flow as soon as there is a path. Drag the board with the mouse to turn it and see the design from any side. Placed something in the wrong spot? Undo, redo, move or take it out, with the buttons or Ctrl+Z. Then you check it: which needs are met, whether the board spreads over two zones and keeps the database private, which services nobody asked for, and a model design, built on the same board, with the reason for each part.

<a href="https://cloud-in-motion.vercel.app/aws/scenarios/sale-day"><img src="docs/images/scenarios.webp" width="100%" alt="An online shop designed on the 3D board: a load balancer in a public subnet, servers and a database in both zones, CloudFront and S3, while a Fargate service waits to be placed"></a>

## Take the exam

Each level ends with an exam, separately for AWS and for Azure: 40 questions in 60 minutes, and 70% to pass. Most of them show something real, such as an error message, a policy, a route table or a bill, and ask what you would do.

You give your name and the date before you start. A server sets the questions, keeps the time and marks the answers. If you pass, you get a certificate with your name, the date, your score and a number of its own. You can download it as a PDF or a picture, and add it to your LinkedIn profile.

<a href="https://cloud-in-motion.vercel.app/aws#lessons"><img src="docs/images/certificates.webp" width="100%" alt="Three certificates of achievement: AWS Builder Level, Azure Builder Level and AWS Industry Level"></a>

Anybody can [check a certificate](https://cloud-in-motion.vercel.app/certificate) by its number. Nobody watches the person who sits the exam, and it is not an AWS or Microsoft certification.

There is also a glossary, a list of commands, and a search over everything (`Ctrl K`). The arrow keys move through a lesson. Your progress stays in your browser. Sign in with Google on the [profile page](https://cloud-in-motion.vercel.app/profile), and it is the same on every device; or get a code instead, with no account at all. The [privacy policy](https://cloud-in-motion.vercel.app/privacy) says what is kept.

## සිංහලෙන්

<p>
  <a href="https://cloud-in-motion.vercel.app/aws/learn/web-app/4?lang=si"><img src="docs/images/sinhala.webp" width="75.5%" alt="A lesson about a full web app, in Sinhala"></a>
  <a href="https://cloud-in-motion.vercel.app/azure/learn/functions/3?lang=si"><img src="docs/images/sinhala-phone.webp" width="22%" alt="A lesson about Azure Functions on a phone, in Sinhala"></a>
</p>

Header එකේ **සිංහල** click කරන්න. පාඩම්, ප්‍රශ්න, සටහන් සහ වචන ඔක්කොම සිංහලෙන් තියෙනවා. Service නම් ඉංග්‍රීසියෙන්ම තියෙන්නේ, AWS සහ Azure ඇතුළේ පේන්නෙත් ඒ නම් නිසා. Phone එකෙනුත් හොඳට වැඩ.

**[සිංහල site එක open කරන්න](https://cloud-in-motion.vercel.app/?lang=si)**

## Reading the pictures

A shape means the same thing in every lesson, on both clouds. The color says what kind of job it does.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/objects-dark.webp">
  <img src="docs/images/objects-light.webp" width="100%" alt="The 14 shapes: people, a web page, a worldwide network, a gate, traffic control, a server, a function, a container, a queue, a database, a disk, file storage, rules and reports, and a data center">
</picture>

## All 66 lessons

Lessons in the same row teach the same idea on each cloud, so you can learn one and then read across.

<details>
<summary><b>Beginner</b>: 12 lessons on AWS, 14 on Azure</summary>

The words, the account, and your first server, file and database.

| AWS | Azure |
| --- | --- |
| [What the cloud is](https://cloud-in-motion.vercel.app/aws/learn/what-is-the-cloud) | [What Azure is](https://cloud-in-motion.vercel.app/azure/learn/what-is-the-cloud) |
| [Regions and Availability Zones](https://cloud-in-motion.vercel.app/aws/learn/regions-and-zones) | [Regions, zones and pairs](https://cloud-in-motion.vercel.app/azure/learn/regions-and-zones) |
| [Console, CLI, SDK](https://cloud-in-motion.vercel.app/aws/learn/tools) | [Portal, CLI and PowerShell](https://cloud-in-motion.vercel.app/azure/learn/tools) |
| [IAM: who can do what](https://cloud-in-motion.vercel.app/aws/learn/iam) | [Entra ID and access](https://cloud-in-motion.vercel.app/azure/learn/entra-id) |
| [Costs: no surprise bills](https://cloud-in-motion.vercel.app/aws/learn/costs) | [Cost Management](https://cloud-in-motion.vercel.app/azure/learn/costs) |
| [EC2: a server you rent](https://cloud-in-motion.vercel.app/aws/learn/ec2) | [Virtual Machines](https://cloud-in-motion.vercel.app/azure/learn/virtual-machines) |
| [S3: files without a server](https://cloud-in-motion.vercel.app/aws/learn/s3) | [Blob Storage](https://cloud-in-motion.vercel.app/azure/learn/blob-storage) |
| [VPC: your private network](https://cloud-in-motion.vercel.app/aws/learn/vpc) | [Virtual Network](https://cloud-in-motion.vercel.app/azure/learn/virtual-network) |
| [RDS: a managed SQL database](https://cloud-in-motion.vercel.app/aws/learn/rds) | [Azure SQL Database](https://cloud-in-motion.vercel.app/azure/learn/azure-sql) |
| [Load balancing and Auto Scaling](https://cloud-in-motion.vercel.app/aws/learn/scaling) | [Load balancers and Scale Sets](https://cloud-in-motion.vercel.app/azure/learn/scaling) |
| [Lambda: code without servers](https://cloud-in-motion.vercel.app/aws/learn/lambda) | [Azure Functions](https://cloud-in-motion.vercel.app/azure/learn/functions) |
| [CloudWatch and CloudTrail](https://cloud-in-motion.vercel.app/aws/learn/monitoring) | [Azure Monitor](https://cloud-in-motion.vercel.app/azure/learn/monitor) |
|  | [Subscriptions and resource groups](https://cloud-in-motion.vercel.app/azure/learn/resource-groups) |
|  | [App Service](https://cloud-in-motion.vercel.app/azure/learn/app-service) |

</details>

<details>
<summary><b>Builder</b>: 10 lessons on AWS, 10 on Azure</summary>

Everything a real web app needs, up to the first automatic release.

| AWS | Azure |
| --- | --- |
| [EBS, EFS, FSx: disks and shared folders](https://cloud-in-motion.vercel.app/aws/learn/storage-types) | [Disks, Files and NetApp](https://cloud-in-motion.vercel.app/azure/learn/storage-types) |
| [Route 53 and CloudFront](https://cloud-in-motion.vercel.app/aws/learn/route53-cloudfront) | [Azure DNS and Front Door](https://cloud-in-motion.vercel.app/azure/learn/front-door) |
| [DynamoDB: fast lookups at any size](https://cloud-in-motion.vercel.app/aws/learn/dynamodb) | [Cosmos DB](https://cloud-in-motion.vercel.app/azure/learn/cosmos-db) |
| [ElastiCache: remember the answer](https://cloud-in-motion.vercel.app/aws/learn/caching) | [Azure Managed Redis](https://cloud-in-motion.vercel.app/azure/learn/caching) |
| [Containers: ECR, ECS, EKS, Fargate](https://cloud-in-motion.vercel.app/aws/learn/containers) | [Container Apps and AKS](https://cloud-in-motion.vercel.app/azure/learn/containers) |
| [API Gateway](https://cloud-in-motion.vercel.app/aws/learn/api-gateway) | [API Management](https://cloud-in-motion.vercel.app/azure/learn/api-management) |
| [SQS, SNS and EventBridge](https://cloud-in-motion.vercel.app/aws/learn/sqs-sns) | [Service Bus and Event Grid](https://cloud-in-motion.vercel.app/azure/learn/messaging) |
| [Put it together: a real web app](https://cloud-in-motion.vercel.app/aws/learn/web-app) | [Put it together: a real web app](https://cloud-in-motion.vercel.app/azure/learn/web-app) |
| [CloudFormation and CDK](https://cloud-in-motion.vercel.app/aws/learn/infrastructure-as-code) | [Bicep: Azure as a file](https://cloud-in-motion.vercel.app/azure/learn/bicep) |
| [Pipelines: from commit to live](https://cloud-in-motion.vercel.app/aws/learn/cicd) | [Azure DevOps and GitHub Actions](https://cloud-in-motion.vercel.app/azure/learn/cicd) |

</details>

<details>
<summary><b>Industry</b>: 10 lessons on AWS, 10 on Azure</summary>

What companies expect: safe networks and permissions, Kubernetes, AI, and a plan for a bad day.

| AWS | Azure |
| --- | --- |
| [VPC in depth: routes, NACLs, endpoints](https://cloud-in-motion.vercel.app/aws/learn/vpc-advanced) | [Firewall, Bastion and routes](https://cloud-in-motion.vercel.app/azure/learn/network-security) |
| [IAM in depth](https://cloud-in-motion.vercel.app/aws/learn/iam-advanced) | [Conditional Access and PIM](https://cloud-in-motion.vercel.app/azure/learn/conditional-access) |
| [Organizations and Control Tower](https://cloud-in-motion.vercel.app/aws/learn/organizations) | [Azure Policy and landing zones](https://cloud-in-motion.vercel.app/azure/learn/governance) |
| [KMS and Secrets Manager](https://cloud-in-motion.vercel.app/aws/learn/encryption) | [Key Vault and encryption](https://cloud-in-motion.vercel.app/azure/learn/key-vault) |
| [GuardDuty, WAF, Shield and friends](https://cloud-in-motion.vercel.app/aws/learn/threat-detection) | [Defender for Cloud and Sentinel](https://cloud-in-motion.vercel.app/azure/learn/defender-sentinel) |
| [EKS: Kubernetes on AWS](https://cloud-in-motion.vercel.app/aws/learn/eks) | [AKS: Kubernetes on Azure](https://cloud-in-motion.vercel.app/azure/learn/aks) |
| [Choosing a database](https://cloud-in-motion.vercel.app/aws/learn/choose-database) | [Choosing a database on Azure](https://cloud-in-motion.vercel.app/azure/learn/choose-database) |
| [Bedrock: generative AI](https://cloud-in-motion.vercel.app/aws/learn/bedrock) | [Microsoft Foundry: AI apps and agents](https://cloud-in-motion.vercel.app/azure/learn/ai-foundry) |
| [Backup and disaster recovery](https://cloud-in-motion.vercel.app/aws/learn/disaster-recovery) | [Backup and Site Recovery](https://cloud-in-motion.vercel.app/azure/learn/disaster-recovery) |
| [The Well-Architected Framework](https://cloud-in-motion.vercel.app/aws/learn/well-architected) | [Thinking like an architect](https://cloud-in-motion.vercel.app/azure/learn/well-architected) |

</details>

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/SihanUdayaratna03/cloud-in-motion.git
cd cloud-in-motion
npm install
npm run dev      # start a local server
```

Lessons, practice, the playground and the search need nothing else. The exams need their server, which answers only the live site.

`npm test` checks every lesson, and `npm run build` makes the finished site in `dist/`.

## How it is built

React, TypeScript and Vite. There is no drawing library and there are no picture files in the lessons: every scene is SVG, projected from a small grid.

A lesson is data. You describe the scene once, then say what changes in each step. This text makes the picture below it:

```ts
lesson({
  slug: 'my-lesson',
  // title, group, blurb, learn …
  plates: 'vpc 0,0 12x8 net Your VPC',
  nodes: `web server 3,4 compute Web server
          db db 9,4 database Database`,
  links: 'web db',
  steps: [idea('A server and its data', ['…'], { add: 'vpc web db', flow: 'web>db>web' })],
  quiz: [ask('Question?', 'Right answer', ['Wrong', 'Wrong', 'Wrong'], 'Why it is right')],
});
```

<p align="center"><img src="docs/images/example.webp" width="62%" alt="The picture that the code draws: a web server and a database in a private network"></p>

The exams, the certificates, the accounts and the shared progress have a server of their own, in TypeScript on Vercel Functions with a Neon Postgres database. Its code is in a private repository, because the exam questions are there too.

```mermaid
flowchart LR
  B[Browser] -->|name and date| S[Exam server]
  S -->|40 questions, no answers| B
  B -->|answers| S
  S -->|score and certificate| B
  C[Anybody] -->|certificate number| S
  S -->|encrypted| D[(Postgres)]
```

The server keeps as little as it can. A name is encrypted with a key made from the certificate number, and the server keeps neither the key nor the number. After a failed exam the name is deleted. There are no accounts, no e-mail addresses, no cookies and no tracking.

| Folder | What it holds |
| --- | --- |
| `src/engine` | The grid, the shapes, the camera and the moving traffic |
| `src/clouds/aws`, `src/clouds/azure` | Lessons, notes, map and reference for each cloud |
| `src/clouds/twins.ts` | Which lesson matches which on the other cloud |
| `src/i18n` | The language switch, and all Sinhala text in `src/i18n/si` |
| `src/lib/sim.ts` | The model behind the playground |
| `src/pages` | One file for each kind of page |
| `src/lib/api.ts` | How the site talks to the exam server |
| `tests` | Checks that every scene, flow, link and translation is valid |

<details>
<summary><b>Add a lesson</b></summary>

Write it as above. `src/engine/compact.ts` explains the short notation. Then add its address to a level in `src/clouds/aws/index.ts` or `src/clouds/azure/index.ts`, its icon to `src/clouds/lesson-icons.ts`, its Sinhala text to a file in `src/i18n/si`, and its link to this page.

Run `npm run lessons` at the end, so that the exam server learns about it. `npm test` reports any step that points at something that is not on screen, and any lesson, note or button without Sinhala text.

</details>

<details>
<summary><b>Correct the Sinhala</b></summary>

The Sinhala lessons are plain text, so a correction needs no code. Find the sentence in `src/i18n/si/*.txt` and change it. The first characters of a line say what it is, and `src/i18n/text.ts` lists them:

```text
# iam
T IAM: කාට මොනවා කරන්න පුළුවන්ද
## Root user ළඟ හැම key එකක්ම තියෙනවා
Sign up වෙන email එක තමයි **root user** වෙන්නේ.
? Sign up වුණාට පස්සේ root user ට මොකද කරන්නේ?
= MFA දාලා, දවසේ වැඩ වලට පාවිච්චි කරන එක නවත්තන්න
```

</details>

<details>
<summary><b>Add an icon</b></summary>

Icons come from [Tabler Icons](https://tabler.io/icons) (MIT). Add the name to `scripts/icons.mjs`, run `npm run icons`, and use it in a lesson picture, in `src/clouds/*/notes.ts` or in `src/clouds/lesson-icons.ts`. None of them is a logo of AWS or Microsoft.

</details>

## Security

The site sends a strict Content Security Policy and HSTS, signs people in only through Google, and encrypts what it keeps. Found a problem? Please report it privately, as [SECURITY.md](SECURITY.md) explains.

## Good to know

This is an independent learning project by [Sihan Udayaratna](https://github.com/SihanUdayaratna03). It is not made or endorsed by Amazon Web Services or Microsoft, and the service names belong to them. Limits and prices change, so check the official [AWS](https://docs.aws.amazon.com/) and [Azure](https://learn.microsoft.com/azure/) documentation before you build.
