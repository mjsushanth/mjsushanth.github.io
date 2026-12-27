export interface Link {
    label: string;
    href: string;
}

export interface Bullet {
    lead: string;
    text: string;
}

export interface PageCopy {
    title: string;
    summary: string;
    bullets: Bullet[];
    technical: string[];
    resources: Link[];
    role?: string;
    company?: string;
    dates?: string;
}

export interface Card {
    summary: string;
    links: Link[];
}

export interface Lab {
    title: string;
    text: string;
    links: Link[];
}

export interface Figure {
    value: string;
    label: string;
}

export interface Action extends Link {
    kind: 'primary' | 'secondary';
    // Shown on the case study page only.
    extra?: boolean;
}

export type Theme = 'fundtrail' | 'claims' | 'finsights' | 'pose' | 'debate' | 'scene' | 'fold' | 'art' | 'plain';

export interface Project extends PageCopy {
    slug: string;
    name: string;
    theme: Theme;
    meta: string;
    card: Card | null;
    actions: Action[];
    facts: Figure[];
    figure: Figure | null;
    deck?: { url: string };
}
