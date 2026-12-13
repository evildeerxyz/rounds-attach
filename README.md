# Rounds Attach

An interactive React attachment composer. Pick documents, spread a stack of paper previews, link a record and reply inside a sample conversation. Built with TypeScript, Vite, Tailwind CSS, Motion and Phosphor icons.

**Live demo:** [attach.seaworthystudio.design](https://attach.seaworthystudio.design) · **Docs:** [attach.seaworthystudio.design/#docs](https://attach.seaworthystudio.design/#docs) · Made by [@hey_emmah](https://x.com/hey_emmah)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png">
  <img alt="The composer with three claim documents stacked above a reply to the denials agent" src="docs/preview-light.png">
</picture>

## Run locally

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+ and npm.

```sh
git clone https://github.com/evildeerxyz/rounds-attach.git
cd rounds-attach
npm ci
npm run dev
```

Open the local URL printed by Vite. It works with a mouse, a trackpad or touch.

## Try it

- Open the paperclip and choose from the claim, connected systems or a linked record. You can also drop files onto the composer.
- Hover over the stack to fan out documents. Select a sheet to inspect it, or drag it away to remove it. With the sheet focused, use Enter or Space to open it and Delete to remove it. Escape closes the preview.
- Type @ to mention a teammate or insert a saved reply. Enter sends and Shift+Enter inserts a line break.
- Choose Light, System or Dark. Start over resets the conversation. Motion follows your operating system’s reduced motion setting.

The conversation, file transfers, system searches and replies are simulated locally. Local files produce illustrative previews from their metadata. The app does not read their contents, upload documents or send messages to a service. Use sample data. Refreshing clears the conversation. Only the appearance preference persists.

## Use it with a coding agent

Give Claude Code, Codex, Cursor or any other coding agent this prompt from your project:

```text
Add Rounds Attach to this app.

1. Clone https://github.com/evildeerxyz/rounds-attach into a temporary folder and read its AGENTS.md.
2. Copy the component files it lists into our components folder.
3. Install the packages it lists and load its styles.css once.
4. Render <Composer /> where we reply to messages, and send its text
   and files through our existing send function.

Keep its look as it is.
```

[AGENTS.md](AGENTS.md) has the steps, props and caveats agents need. If you open this repo itself in Claude Code, its
`CLAUDE.md` points to the same file. Agents that read the web can use
[llms.txt](https://attach.seaworthystudio.design/llms.txt).

## Reuse the composer

```tsx
import { Composer } from "./Composer";
import { CLAIM, CLAIM_FILES, SYSTEM_FILES } from "./files";
import "./styles.css";

export function Example() {
  return (
    <div className="rd" data-theme="light">
      <Composer
        to="Alex"
        claim={{ label: "Claim files", id: CLAIM, who: "Maria Delgado", files: CLAIM_FILES }}
        systems={SYSTEM_FILES}
        onSend={({ text, files }) => console.log(text, files.length)}
      />
    </div>
  );
}
```

Copy `src/` without the demo site's files (`main.tsx`, `App.tsx`, `Appearance.tsx`, `Header.tsx`, `Docs.tsx`) and install `motion`, `@phosphor-icons/react`, `boring-avatars` and `@fontsource-variable/geist`. See `src/App.tsx` for the thread, theme and reset logic. `Composer.tsx` owns the draft and dispatches `onSend`. `AttachMenu.tsx` and `Tools.tsx` provide pickers. `Attachments.tsx` handles gestures and the reader, with sheet artwork in `PaperPage.tsx`. Replace the fixtures in `files.ts` and `sources.ts` to change the examples. The callback receives attachment descriptors. A real upload flow would also need to retain the original files and replace the simulated progress.

## Build and preview

```sh
npm run typecheck
npm run build
npm run preview
```

Serve the contents of `dist/` with a static web server. The production build uses relative asset paths and bundles fonts locally. No environment variables or API keys are needed.

## Credits

Typography by Geist via Fontsource. Icons by Phosphor and avatars by Boring Avatars. Third-party logos in the sample picker identify the example integrations and belong to their respective owners.

## License

The code is released under the [MIT License](LICENSE). The third-party logos in `src/logos` are not covered by it.
