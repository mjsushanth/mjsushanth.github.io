// Turns a rendered project document into page parts. The words stay as written.
// The code repository is private, so links into it become plain text, and each
// mermaid block is replaced by its pre-rendered SVG from src/diagrams.
const diagrams = import.meta.glob<string>('../diagrams/*.svg', { query: '?raw', import: 'default', eager: true });

const pages: Record<string, string> = {
    'architecture.md': 'ai-claims-architecture.html',
    'low-level-design.md': 'ai-claims-low-level-design.html',
};

const names: Record<string, string[]> = {
    architecture: ['The layers of the application and what each one calls', 'How one case is assessed, checked and saved', 'How an investigator works through a case, step by step'],
    'low-level-design': ['The domain objects and how they relate', 'How the AI core builds a request and checks the answer', 'How the casebook stores records and events', 'How the application is wired together at start'],
};

function link(all: string, target: string, text: string, resolve: (to: string) => string): string {
    if (/^(https?:|#)/.test(target)) return all;
    if (pages[target]) return `<a href="${resolve(pages[target])}">${text}</a>`;
    return text.includes('<code>') || !/[./_]/.test(text) ? text : `<code>${text}</code>`;
}

function table(html: string): string {
    const heads = [...html.matchAll(/<th[^>]*>(.*?)<\/th>/gs)].map((match) => match[1].replace(/<[^>]+>/g, ''));
    const rows = html.replace(/<tr>(.*?)<\/tr>/gs, (row) => {
        let column = 0;
        return row.replace(/<td[^>]*>/g, () => `<td data-label="${heads[column++]}">`);
    });
    return `<div class="table columns-${heads.length}">${rows}</div>`;
}

export function prepare(id: string, html: string, resolve: (to: string) => string): string {
    let count = 0;
    const diagram = () => {
        const svg = diagrams[`../diagrams/${id}-${++count}.svg`];
        const name = names[id][count - 1];
        if (!svg || !name) throw new Error(`No diagram ${count} for ${id}`);
        const prefix = `${id}-${count}-`;
        const own = svg
            .replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`)
            .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`)
            .replace('<svg ', `<svg aria-label="${name}" `);
        return `<figure class="diagram" tabindex="0" role="group" aria-label="Diagram: ${name}">${own}</figure>`;
    };
    const out = html
        .replace(/<h1[^>]*>.*?<\/h1>/s, '')
        .replace(/<pre[^>]*?(?:data-language="mermaid"|><code class="language-mermaid").*?<\/pre>/gs, diagram)
        .replace(/<table>.*?<\/table>/gs, table)
        .replace(/<a href="([^"]+)">(.*?)<\/a>/gs, (all, target, text) => link(all, target, text, resolve));
    if (count !== names[id].length) throw new Error(`${id}: replaced ${count} of ${names[id].length} diagrams`);
    return out;
}
