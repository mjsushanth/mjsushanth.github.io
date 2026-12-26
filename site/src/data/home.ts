// Home page cards. Each point leads with the result in bold, then says how.
// Every number comes from the bullets in content.ts or from the resume.

export interface HomeCard {
    slug: string;
    line: string;
    stack: string;
    points: string[];
    skills: string[];
}

export const flagships: HomeCard[] = [
    {
        slug: 'fundtrail',
        line: 'Follow money through a year of the public Bitcoin ledger.',
        stack: 'Spark, Iceberg, AWS, Next.js',
        points: [
            '**Built a lakehouse of 6+ billion rows across 40+ tables** from the 2.2 TB public Bitcoin ledger.',
            '**Turned following money into an integer join** by redesigning nested records around time-ordered 64-bit keys.',
            '**Grouped 68.8 million addresses** with graph contraction and union-find, after label propagation failed to converge in 20 rounds.',
            '**Traced funds up to four payments deep**, accounting for all of the value at every step.',
            '**Cut CPU per row 19x** in a 90-day benchmark of a slow Spark job, by replacing 531 checks per row with hash lookups.',
            '**Served lookups from files on S3**, reading about 5 MB per transaction instead of scanning an 18.7 GB index.',
        ],
        skills: ['PySpark', 'Apache Iceberg', 'EMR Serverless', 'Athena', 'Step Functions', 'Terraform', 'dbt', 'Graph algorithms', 'TypeScript'],
    },
    {
        slug: 'ai-claims-investigator',
        line: 'An LLM reads each fraud referral first. The investigator decides.',
        stack: 'Python, Claude and OpenAI APIs, SQLite',
        points: [
            '**Got 251 of 251 valid, checked results** from LLM calls, using a strict schema, code checks and one automatic repair.',
            '**Kept the prompt, JSON schema and checks in step** by generating all three from the same typed rules.',
            '**Turned 8 regulatory and industry sources into 6 editable rule files**, so analysts can steer the AI without code changes.',
            '**Ran the product discovery**: 34 requirements questions became 45 recorded design decisions.',
            '**Kept people in charge**: only an investigator can set the outcome, and every step stays in an append-only trail.',
            '**Shipped it live** with Docker and 600+ tests. A full re-run of the queue costs $0.10.',
        ],
        skills: ['LLM engineering', 'Structured output', 'Guardrails', 'LLM evaluation', 'Product discovery', 'System design', 'Docker'],
    },
    {
        slug: 'finsights',
        line: 'Answers from SEC filings, cited to the exact sentence.',
        stack: 'RAG, Bedrock, S3 Vectors, Fargate',
        points: [
            '**Embedded 614K filing sentences for $2.21**, with checkpoint and resume across two providers.',
            '**Joined exact KPI lookup with semantic search**: 9,260 facts and 97 metrics beside vector retrieval, in one cited answer.',
            '**Reached 82% Hit@5** and 0.826 BERTScore, measured on three gold tiers and a 31-question business suite.',
            '**Turned down a reranker on evidence**: it cut cost 32%, but 5 of 10 held-out answers got worse.',
            '**Streamed the first byte in 4.3 ms** against 8.96 s of total processing.',
            '**Deployed on AWS Fargate** with a $0.29 a month idle floor and one command to bring it up or down.',
        ],
        skills: ['RAG', 'Retrieval evaluation', 'Vector search', 'AWS Bedrock', 'Server-sent events', 'ECS Fargate', 'Cost modelling'],
    },
    {
        slug: 'text-to-pose',
        line: 'Type a caption, get a 3D human pose.',
        stack: 'Diffusion, CLIP, PyTorch',
        points: [
            '**Built a CNN-Transformer diffusion model** that turns captions into 3D poses, guided by CLIP through cross-attention.',
            '**Cut training time per step by 9.9x**, and ran ablations over guidance strength and conditioning dropout.',
            '**Reproduced the published R-Precision of 0.797** with my own evaluator, confirmed by a second independent one.',
            '**Found and fixed a silent decoding bug** that read the wrong 66 of 263 features in every frame.',
            '**Tested how CLIP handles left and right**: it separates them poorly, yet 4,640 test captions show no spatial gap.',
        ],
        skills: ['Diffusion models', 'PyTorch', 'CLIP', 'Cross-attention', 'Ablation studies', 'Evaluation design'],
    },
    {
        slug: 'socraitic',
        line: 'Local LLMs debate a motion, and a panel of judges scores them.',
        stack: 'LangGraph, MCP, MLX',
        points: [
            '**Ran a 13-node LangGraph workflow** feeding 16 parallel judge tasks, with resume proven against a forced crash.',
            '**Fit about 34 GB of model weights into 24 GB of memory** by never loading debaters and judges together.',
            '**Caught 9 silent defects** by classifying every model output as it arrives: empty, truncated, leaked markers or unparseable.',
            '**Compressed about 8,262 retrieved tokens to about 150** per debater, searching 14,195 documents.',
            '**Exposed 9 tools and 7 resources over MCP**, with stdio and HTTP proven to behave the same.',
        ],
        skills: ['LangGraph', 'MCP', 'MLX', 'Local LLMs', 'Hybrid retrieval', 'LLM judges', 'Failure analysis'],
    },
];

export interface Job {
    role: string;
    place: string;
    dates: string;
    points: string[];
    links: { label: string; href: string }[];
}

export const jobs: Job[] = [
    {
        role: 'Data Science Fellow',
        place: 'Chicago Education Advocacy Cooperative (ChiEAC), Data Science Alliance',
        dates: 'August 2026 to present',
        points: [
            '**Built Fundtrail**, a Next.js app and AWS lakehouse for investigating Bitcoin payments: look up an address, trace the money and see how groups behave.',
            '**Built AI Claims Investigator**, a triage and investigation platform for insurance fraud teams, with LLM risk assessment, next actions and an append-only audit trail.',
        ],
        links: [
            { label: 'Fundtrail', href: 'fundtrail.html' },
            { label: 'AI Claims Investigator', href: 'ai-claims-investigator.html' },
        ],
    },
    {
        role: 'Independent Research',
        place: 'Northeastern University, voluntary research under the Head TA/RA',
        dates: 'February 2026 to June 2026',
        points: [
            '**Delivered research for an AI grant discovery and writing platform** covering 1,500+ documents, on AWS with Titan Embeddings and an accessible React frontend.',
            '**Showed that a reranker pulled in the wrong years**: on 75 gold questions, 45.2% of its top 8 were from the wrong fiscal year, against 31.5% unpruned.',
            '**Built a RAG evaluation method** with blind gold sets, a placebo-calibrated noise floor and six sealed test sets, then compared 5 families of automatic metrics against it.',
        ],
        links: [],
    },
    {
        role: 'Data & Machine Learning Engineer',
        place: 'Innova Solutions, Financial Machine Learning',
        dates: 'December 2021 to November 2023',
        points: [
            '**Predicted which assignments would end**: 77% of the top-decile flags did, against a base rate of about 29%, using an XGBoost hazard model (AUC 0.71).',
            '**Cut the average bill-rate miss from $6.72 to $3.65 an hour** by replacing a flat markup with quantile models for each deal.',
            '**Ranked next-month payers at 0.80 AUC**, with call lists ordered by exposure and a flag covering $3.6M of stuck receivables.',
            '**Surfaced 45,685 lines representing $37.17M in revenue** against near-zero pay, using rules, Isolation Forest and autoencoders.',
            '**Built in governance**: point-in-time features, leakage controls, traceability and retraining checks.',
        ],
        links: [{ label: 'Read this work in detail', href: 'financial-ml.html' }],
    },
    {
        role: 'Data Engineer',
        place: 'Innova Solutions, FP&A and Operational Analytics',
        dates: 'December 2019 to November 2021',
        points: [
            '**Built and ran the Oracle data warehouse** behind 11+ finance and operations programs, bringing together 8+ systems.',
            '**Was the technical point of contact** for finance, sales leadership and acquired brands, turning their asks into metrics, data contracts and pipelines.',
            '**Matched identities across systems with no shared keys**, using 6+ layered match patterns, collision review and manual overrides.',
            '**Shipped 25+ Power BI dashboards** on models with 354 measures, saving 70+ hours a month.',
            '**Conducted 35+ hiring interviews**, mentored junior engineers and earned the Innova Idol Award.',
        ],
        links: [{ label: 'Read this work in detail', href: 'data-engineering.html' }],
    },
];

export const skills: { group: string; items: string }[] = [
    {
        group: 'Programming',
        items: 'Python, SQL, Pandas, NumPy, Polars, PyTorch, OpenCV, scikit-learn, XGBoost, lifelines, statsmodels, MLX-LM',
    },
    {
        group: 'Generative AI',
        items: 'RAG, LangGraph, LangChain, LlamaIndex, MCP, vector search, hybrid retrieval, reranking, metadata filtering, prompt engineering, LLM evaluation, grounding and hallucination analysis',
    },
    {
        group: 'Machine learning',
        items: 'Quantile regression, survival analysis, hazard models, anomaly detection, feature engineering, cross-validation, Optuna, MLflow',
    },
    {
        group: 'Serving and apps',
        items: 'FastAPI, Streamlit, Ollama, vLLM, Triton Inference Server, Docker, Kubernetes, CI/CD, GitHub Actions',
    },
    {
        group: 'AWS',
        items: 'Bedrock, SageMaker, Lambda, ECS Fargate, EMR Serverless, Athena, Glue, S3 Iceberg, S3 Vectors, DynamoDB, EventBridge',
    },
    {
        group: 'Data engineering and BI',
        items: 'PySpark, Airflow, Talend, Oracle ADW, SQL Server, PostgreSQL, DuckDB, Power BI, Power Query, warehouse modeling, ETL/ELT, data quality and reconciliation',
    },
];

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const rich = (text: string) => escape(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
