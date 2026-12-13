# Rounds Attach: notes for coding agents

Rounds Attach is a React reply box where attachments are drawn as paper: pick pages from a record's files or a
connected system, drop files in, read a page big, drag one away to remove it, mention a teammate and send.

## Add it to another app

Needs React 19 and Tailwind CSS v4.

1. Copy everything in `src/` into one folder in the app, for example `src/components/attach/`, except the files that
   make up the demo site: `main.tsx`, `App.tsx`, `Appearance.tsx`, `Header.tsx` and `Docs.tsx`. Keep `logos/`.
2. Install the packages it uses:

   ```sh
   npm install motion @phosphor-icons/react boring-avatars @fontsource-variable/geist
   ```

3. Import the copied `styles.css` once. Its first line is `@import "tailwindcss";`. Delete that line if the app already
   imports Tailwind, and check that Tailwind scans the copied folder (an `@source` line if the app limits sources).
4. Import `@fontsource-variable/geist` once, unless the app already loads Geist.
5. Render `Composer` inside an element with the class `rd` and `data-theme="light"` or `data-theme="dark"`:

   ```tsx
   import { Composer } from "./components/attach/Composer";

   <div className="rd" data-theme="light">
     <Composer to="Denials agent" onSend={({ text, files }) => sendReply(text, files)} />
   </div>
   ```

   Wire `onSend` to the app's own send function. Match the theme to the app's light or dark mode.

## Props

| Prop | Type | What it does |
|---|---|---|
| `to` | `string` (required) | Who the reply goes to; shows in the placeholder. |
| `onSend` | `({ text, files }) => void` (required) | Called on send. `files` are `Attachment` descriptors from `files.ts`, not uploads. |
| `claim` | `{ label, id, who?, files: Pick[] }` | The record's files, offered first in the attach menu. |
| `systems` | `Record<string, Pick[]>` | Files per connected system, keyed by the ids in `sources.ts`. |
| `about` | `{ id, who?, icon }` | The record the reply is about, shown in the foot. `icon` is a Phosphor icon. |
| `due` | `string` | A due date tag beside the record. |

`files.ts` holds the sample files (`CLAIM`, `CLAIM_FILES`, `SYSTEM_FILES`, `RECORDS`) and the types. `sources.ts` holds
the connected systems and the team used for mentions. Replace both with the app's own data.

## Things to know

- Uploads are simulated. The original `File` objects aren't kept. For real uploads, keep them in `addFiles` in
  `Composer.tsx` and replace the progress timer with the upload's progress.
- Logos load with `new URL("./logos/…", import.meta.url)`, which Vite and webpack 5 handle. With another bundler,
  point each system's `logo` at an image URL instead.
- Keep the look as it is (colours, Geist, the stitched buttons) unless the person asks for changes.
- The logos in `src/logos` belong to their owners and aren't covered by the MIT license. Replace them with the app's
  own systems before shipping.

## This repo

`npm run dev` runs the demo, `npm run typecheck` checks types, `npm run build` builds to `dist/`.
