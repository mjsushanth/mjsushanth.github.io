# Portfolio site

Static Astro site for https://mjsushanth.github.io/.

    npm install
    npm run dev       # preview at http://localhost:4350
    npm run build     # writes dist/
    npm run verify    # checks links in dist/ before a deploy

| To change | Edit |
| :-- | :-- |
| Home page cards, experience bullets and skills | `src/data/home.ts` |
| The Fundtrail live address | `src/data/links.ts` |
| Case study text | `src/data/content.ts` |
| Buttons, key numbers and project colours | `src/data/projects.ts` |
| AI Claims documents | `src/content/ai-claims/*.md`, copied as written from the project |
| Colours and spacing | `src/styles/tokens.css` |

Diagrams in the AI Claims documents are pre-rendered from their mermaid blocks to `src/diagrams/`. After changing a
mermaid block, render it again and keep the name `<document>-<number>.svg`.

While the public Fundtrail address in `src/data/links.ts` is empty, the published site leaves those two buttons out and
only the local preview shows them. `npm run verify` fails if any page links to a local machine.
