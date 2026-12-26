// Checks the built site: every internal link, anchor and file exists, and no page
// links to this machine or to a private repository.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url).pathname;
const pages = readdirSync(dist).filter((name) => name.endsWith('.html'));
const html = new Map(pages.map((name) => [name, readFileSync(dist + name, 'utf8')]));
const problems = [];

for (const [page, text] of html) {
    for (const [, target] of text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
        if (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(target)) {
            problems.push(`${page}: links to this machine, ${target}`);
        } else if (/github\.com\/mjsushanth\/(ai-claims-investigator|fundtrail)/i.test(target)) {
            problems.push(`${page}: links to a private repository, ${target}`);
        } else if (!/^(https?:|mailto:|data:)/.test(target)) {
            const [path, hash] = target.split('#');
            const file = path === '' ? page : path === '/' ? 'index.html' : path.replace(/^\//, '');
            if (!existsSync(dist + file)) problems.push(`${page}: missing ${target}`);
            else if (hash && !html.get(file)?.includes(`id="${hash}"`)) problems.push(`${page}: missing anchor ${target}`);
        }
    }
}

if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
}
console.log(`${pages.length} pages checked, no problems`);
