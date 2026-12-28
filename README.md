# Cloud in Motion

Learn AWS and Azure from the basics by watching them work. Every lesson is an animated, isometric model that changes step by step, with a plain-language explanation beside it.

**Live: [cloud-in-motion.vercel.app](https://cloud-in-motion.vercel.app)**

![The front page, with AWS and Azure side by side](public/og.png)

## What is inside

- **34 lessons**: 16 for AWS and 18 for Azure, about six steps each, from "what is the cloud" to a complete web app
- **Playground**: build a web app, send it traffic, then break a server, a zone or the database and see what users notice
- **Practice**: questions for every lesson, with an explanation after each answer
- **Reference**: services, glossary and CLI commands, with the matching name on the other cloud
- **Compare**: the same ideas on both clouds, and what trips people up when they switch
- Search across everything (`Ctrl K`), light and dark themes, keyboard control, phone layout. Progress is kept in the browser, with no account.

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
| `src/clouds/aws`, `src/clouds/azure` | Lessons, map, reference and names for each cloud |
| `src/clouds/twins.ts` | Which lesson matches which on the other cloud |
| `src/lib/sim.ts` | The playground model |
| `src/pages` | One file for each kind of page |
| `tests` | Checks that every scene, flow and link in the lessons is valid |

### Add a lesson

A lesson is data. Describe the scene once, then say what changes in each step:

```ts
scene: scene(
  [plate('vpc', 0, 0, 12, 10, 'VPC', 'net')],
  [node('web', 'server', 3, 4, 'Web server', 'compute'), node('db', 'db', 9, 4, 'Database', 'database')],
  [link('q', 'web', 'db')],
),
steps: [
  { kind: 'Idea', title: 'A server and its data', body: ['...'], add: ['vpc', 'web', 'db'], flows: [{ path: ['q', '-q'] }] },
]
```

`npm test` reports any step that points at something that is not on screen.

## Note

An independent learning project, not made or endorsed by Amazon Web Services or Microsoft. Limits and prices change, so check the official documentation before you build.
