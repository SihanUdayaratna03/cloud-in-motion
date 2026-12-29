# Cloud in Motion

Learn AWS and Azure from the basics by watching them work. Every lesson is an animated, isometric model that changes step by step, with a plain-language explanation beside it.

**Live: [cloud-in-motion.vercel.app](https://cloud-in-motion.vercel.app)**

![The front page, with AWS and Azure side by side](public/og.png)

## What is inside

- **English and Sinhala**: press සිංහල in the header, or open any page with `?lang=si`. Service names stay in English, because that is what the consoles show
- **Notes first**: what each service does, when to use it, and its match on the other cloud. 105 services, with the ones to learn first on top
- **66 lessons in three levels**: Beginner, Builder and Industry. 32 for AWS and 34 for Azure
- **Playground**: build a web app, send it traffic, then break a server, a zone or the database and see what users notice
- **Practice**: three questions for every lesson, with the reason behind each answer
- **Compare**: the same ideas on both clouds, and what trips people up when they switch
- **Reference**: a glossary and CLI commands
- Search across everything (`Ctrl K`), light and dark themes, keyboard control, phone layout. Progress is kept in the browser, with no account

## Run it

```bash
npm install
npm run dev      # start a local server
npm test         # check the lessons and the playground model
npm run build    # type-check and build into dist/
```

## How it is built

React, TypeScript and Vite. No drawing library: the scenes are SVG, projected from a small grid.

| Folder | What it holds |
| --- | --- |
| `src/engine` | Isometric projection, shapes, camera, animated traffic |
| `src/clouds/aws`, `src/clouds/azure` | Lessons, notes, map and reference for each cloud |
| `src/i18n` | The language switch, and all Sinhala text in `src/i18n/si` |
| `src/clouds/twins.ts` | Which lesson matches which on the other cloud |
| `src/lib/sim.ts` | The playground model |
| `src/pages` | One file for each kind of page |
| `tests` | Checks that every scene, flow and link in the lessons is valid |

### Add a lesson

A lesson is data. Describe the scene once, then say what changes in each step. `src/engine/compact.ts` explains the short notation:

```ts
lesson({
  slug: 'my-lesson',
  // title, group, blurb, learn …
  plates: 'vpc 0,0 12x10 net VPC',
  nodes: `web server 3,4 compute Web server
db db 9,4 database Database`,
  links: 'web db',
  steps: [idea('A server and its data', ['…'], { add: 'vpc web db', flow: 'web>db>web' })],
  quiz: [ask('Question?', 'Right answer', ['Wrong', 'Wrong', 'Wrong'], 'Why it is right')],
});
```

Then add its address to a level in `src/clouds/aws/index.ts` or `src/clouds/azure/index.ts`, and its Sinhala text to a file in `src/i18n/si`.

### Add an icon

Icons come from [Tabler Icons](https://tabler.io/icons) (MIT). Add the name to `scripts/icons.mjs`, run `npm run icons`, and use it in a lesson picture, in `src/clouds/*/notes.ts` or in `src/clouds/lesson-icons.ts`. None of them is a logo of AWS or Microsoft.

### Correct the Sinhala

The Sinhala lessons are plain text, so a correction needs no code. Find the sentence in `src/i18n/si/*.txt` and change it. The first characters of a line say what it is, and `src/i18n/text.ts` lists them:

```text
# iam
T IAM: කාට මොනවා කරන්න පුළුවන්ද
## Root user ළඟ හැම key එකක්ම තියෙනවා
Sign up වෙන email එක තමයි **root user** වෙන්නේ.
? Sign up වුණාට පස්සේ root user ට මොකද කරන්නේ?
= MFA දාලා, දවසේ වැඩ වලට පාවිච්චි කරන එක නවත්තන්න
```

`npm test` reports any step that points at something that is not on screen, and any lesson, note or button without Sinhala text.

## Note

An independent learning project, not made or endorsed by Amazon Web Services or Microsoft. Limits and prices change, so check the official documentation before you build.
