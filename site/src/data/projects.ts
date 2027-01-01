import { cards, pages } from './content';
import { fundtrailLinks } from './links';
import type { Action, Project, Theme } from './types';

export { intro, labs } from './content';

export const email = 'markapudi.j@northeastern.edu';
export const github = 'https://github.com/mjsushanth';
export const linkedin = 'https://www.linkedin.com/in/mjoelsushanth/';

type Extra = Partial<Pick<Project, 'theme' | 'actions' | 'facts' | 'figure' | 'deck'>> & {
    name: string;
};

const sentences = (text: string): string[] => text.split(/(?<=\.)\s+(?=[A-Z])/);

function cardLink(slug: string, label: string): string {
    const link = cards[slug]?.links.find((item) => item.label === label);
    if (!link) throw new Error(`No "${label}" link on the ${slug} card`);
    return link.href;
}

const secondary = (slug: string, label: string, shown = label): Action => ({
    kind: 'secondary',
    label: shown,
    href: cardLink(slug, label),
});

const deck = (slug: string) => ({ url: cardLink(slug, 'Deck') });

const openDeck = (slug: string): Action => ({ kind: 'primary', label: 'Deck', href: cardLink(slug, 'Deck') });

const extras: Record<string, Extra> = {
    fundtrail: {
        name: 'Fundtrail',
        theme: 'fundtrail',
        actions: fundtrailLinks
            ? [
                  { kind: 'primary', label: 'Live site', href: fundtrailLinks.live },
                  { kind: 'secondary', label: 'Architecture', href: fundtrailLinks.architecture },
                  { kind: 'secondary', label: 'Change detection', href: fundtrailLinks.model, extra: true },
              ]
            : [],
        facts: [
            { value: '6.8 billion', label: 'rows across 49 tables' },
            { value: '68.8 million', label: 'addresses grouped' },
            { value: '0.6%', label: 'mean error for the change model, against 6.8% for rules' },
        ],
    },
    'ai-claims-investigator': {
        name: 'AI Claims Investigator',
        theme: 'claims',
        actions: [
            { kind: 'primary', label: 'Live demo', href: 'https://djjftyzxmr6wb.cloudfront.net/' },
            { kind: 'secondary', label: 'Slides', href: 'ai-claims-investigator.html#slides' },
            { kind: 'secondary', label: 'Architecture', href: 'ai-claims-architecture.html' },
            { kind: 'secondary', label: 'Low-level design', href: 'ai-claims-low-level-design.html', extra: true },
        ],
        facts: [
            { value: '251 of 251', label: 'assessment calls returned a valid, checked result' },
            { value: '$0.10', label: 'for a full live re-run of the queue' },
            { value: '600+', label: 'tests' },
        ],
    },
    finsights: {
        name: 'FinSights',
        theme: 'finsights',
        actions: [openDeck('finsights'), secondary('finsights', 'Repository')],
        facts: [
            { value: '614,647', label: 'sentence embeddings' },
            { value: '$0.014', label: 'per query' },
            { value: '4.3 ms', label: 'to first byte, against 8.96 s total' },
        ],
        deck: deck('finsights'),
    },
    'text-to-pose': {
        name: 'Text-to-Pose',
        theme: 'pose',
        actions: [
            openDeck('text-to-pose'),
            secondary('text-to-pose', 'Evaluation Repository', 'Repository'),
            { ...secondary('text-to-pose', 'Model Repository', 'Round one repository'), extra: true },
        ],
        facts: [
            { value: '0.617', label: 'measured on the released model, against 0.611 published' },
            { value: '4,640', label: 'generated motions scored' },
            { value: '2', label: 'independent evaluators' },
        ],
        deck: deck('text-to-pose'),
    },
    socraitic: {
        name: 'SocrAItic Circle',
        theme: 'debate',
        actions: [
            openDeck('socraitic'),
            secondary('socraitic', 'mlx-debate-lab Repository', 'Repository'),
            { ...secondary('socraitic', 'Debater Repository', 'Debater repository'), extra: true },
        ],
        facts: [
            { value: '13', label: 'graph nodes' },
            { value: '34 GB', label: 'of model weights in 24 GB of memory' },
            { value: '9', label: 'silent defects caught' },
        ],
        deck: deck('socraitic'),
    },
    'multiview-3d': {
        name: 'Multi-View 3D',
        theme: 'scene',
        actions: [
            { kind: 'primary', label: 'Repository', href: 'https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330' },
            secondary('multiview-3d', 'Report'),
        ],
        facts: [
            { value: '1.01 million', label: 'features from 18 photos' },
            { value: '3,281', label: 'matches kept after checking' },
            { value: '438', label: 'points tracked across photos' },
        ],
    },
    'protein-prediction': {
        name: 'Protein Structure Prediction',
        theme: 'fold',
        actions: [
            { kind: 'primary', label: 'Repository', href: 'https://github.com/mjsushanth/ML_Protein_Structure_Prediction' },
            secondary('protein-prediction', 'Report'),
        ],
        facts: [
            { value: '67.17%', label: 'accuracy with my CRF' },
            { value: '514', label: 'proteins in the benchmark' },
            { value: '4', label: 'kinds of model compared' },
        ],
    },
    'late-interaction': { name: 'Late-Interaction Retrieval', figure: { value: '38%', label: 'lower training loss' } },
    'artist-classification': {
        name: 'Artist Classification',
        theme: 'art',
        facts: [
            { value: '8,774', label: 'paintings by 50 artists' },
            { value: '47.2%', label: 'accuracy from image features alone' },
            { value: '89.2%', label: 'once the genre is added' },
        ],
    },
    'satellite-change-detection': {
        name: 'OSCD Change Detection',
        figure: { value: '1.6x', label: 'the classical F1' },
    },
    'data-engineering': {
        name: 'Data Platform & Analytics Engineering',
        figure: { value: '88%', label: 'entity-resolution accuracy' },
    },
    'financial-ml': {
        name: 'Financial Machine Learning',
        figure: { value: '$37.17M', label: 'in revenue against near-zero pay' },
    },
};

export const projects: Project[] = Object.entries(pages).map(([slug, copy]) => {
    const extra = extras[slug];
    const card = cards[slug] ?? null;
    const fromCard: Action[] = (card?.links ?? []).map((link, i) => ({ ...link, kind: i === 0 ? 'primary' : 'secondary' }));
    return {
        ...copy,
        slug,
        theme: 'plain' as Theme,
        meta: sentences(copy.summary)[0],
        card,
        actions: fromCard,
        facts: [],
        figure: null,
        ...extra,
    };
});

export function project(slug: string): Project {
    const found = projects.find((item) => item.slug === slug);
    if (!found) throw new Error(`Unknown project ${slug}`);
    return found;
}

export const moreWork = [
    'late-interaction',
    'satellite-change-detection',
].map(project);
