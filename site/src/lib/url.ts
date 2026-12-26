// The dev server serves pages without the extension; the built site needs it.
export function href(target: string): string {
    if (/^(https?:|mailto:|#)/.test(target)) return target;
    const [path, hash] = target.replace(/^\//, '').split('#');
    const page = import.meta.env.DEV ? path.replace(/\.html$/, '') : path;
    return `/${page === 'index.html' ? '' : page}${hash ? `#${hash}` : ''}`;
}
