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
        stack: 'PySpark, Iceberg, dbt, Spark MLlib, LightGBM, ONNX, EMR Serverless, Lambda, Athena, Step Functions, Terraform, Next.js',
        points: [
            '**Built a lakehouse of 6.8 billion rows across 49 tables** from the 2.2 TB public Bitcoin ledger, with PySpark, Iceberg and dbt.',
            '**Trained a model to find the change in a payment**, the part that returns to the sender. Spark MLlib trees plus rules raised coverage from 52% to 82% and accuracy from 95.9% to 98.2%.',
            '**Rebuilt it in LightGBM and cut mean error from 6.8% to 0.6%** on 228K later payments, by staying silent on more of the uncertain ones.',
            '**Served one ONNX model two ways**: AWS Lambda for live answers, and EMR Serverless for a batch of 9.8 million payments.',
            '**Grouped 68.8 million addresses** with graph contraction and union-find, and traced funds up to four payments deep.',
            '**Load-tested it at over twice its capacity**: p95 latency held at 428 ms for the 68% of requests served, with no server errors.',
        ],
        skills: ['PySpark', 'Spark MLlib', 'LightGBM', 'ONNX', 'Apache Iceberg', 'dbt', 'EMR Serverless', 'AWS Lambda', 'Athena', 'Glue', 'Step Functions', 'EventBridge', 'CloudFront', 'Terraform', 'GitHub Actions', 'Graph algorithms', 'k6', 'Next.js', 'React', 'TypeScript', 'SQL'],
    },
    {
        slug: 'ai-claims-investigator',
        line: 'An LLM reads each fraud referral first. The investigator decides.',
        stack: 'Python, LLMs, Amazon Bedrock, React, AWS',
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
    {
        slug: 'multiview-3d',
        line: 'Finds the same points across photos of a scene, the groundwork for 3D reconstruction.',
        stack: 'OpenCV, PyTorch, COLMAP, ETH3D',
        points: [
            '**Extracted 1 million features** from 18 photos of one courtyard, at 25.7 megapixels each.',
            '**Kept only the matches that fit one camera geometry**, using nearest-neighbour search, a ratio test and RANSAC.',
            '**Linked them into 438 tracks**, each following one physical point across 3.5 photos on average.',
            '**Wrote the colour conversion by hand in PyTorch**, then evened out contrast and noise before detecting features.',
            '**Handed the result to COLMAP** as a validated database. The full 3D reconstruction is the open next step.',
        ],
        skills: ['Computer vision', 'Multi-view geometry', 'SIFT', 'RANSAC', 'OpenCV', 'PyTorch', 'COLMAP'],
    },
    {
        slug: 'protein-prediction',
        line: 'Predicts how each part of a protein folds: helix, sheet or coil.',
        stack: 'CRF, HMM, SVM, BiLSTM',
        points: [
            '**Built a CRF that reached 67.17% accuracy** on the CB513 benchmark, balanced across all three shapes.',
            '**Designed features for sheets**, the hard case, so the model can link residues that sit apart in the sequence.',
            '**Explained why the HMM failed**: it collapsed into predicting almost only coil, even with balancing.',
            '**Compared four kinds of model.** An SVM on evolutionary profiles scored highest, at 74.91%.',
        ],
        skills: ['Conditional random fields', 'Hidden Markov models', 'Feature engineering', 'SVM', 'BiLSTM', 'Bioinformatics'],
    },
    {
        slug: 'artist-classification',
        line: 'Who painted it? Classic computer vision against deep networks.',
        stack: 'SIFT, SVM, CNNs, autoencoders',
        points: [
            '**Compared three approaches** on 8,774 paintings by 50 artists.',
            '**Classic image features held up best on little data**: 47.2%, against 39.84% for ResNet-50 and 38.26% for VGG-16.',
            '**Adding the genre lifted accuracy to 89.2%**, which shows how much context a picture alone leaves out.',
            '**Ran the autoencoder study**, with two image sizes and three clustering methods. The best result was 31% on 5 artists.',
            '**Found out why it fell short**: the autoencoders kept the colours and lost the brushwork that tells painters apart.',
        ],
        skills: ['SIFT', 'SVM', 'CNNs', 'Autoencoders', 'Clustering', 'PyTorch', 'Error analysis'],
    },
    {
        slug: 'text-to-pose',
        line: 'Research in two rounds: build a text-to-pose model, then find out what it really learned.',
        stack: 'Diffusion, CLIP, PyTorch',
        points: [
            '**Round one: built a CLIP-guided diffusion model from scratch.** Its loss fell, but I had no measure of pose quality.',
            '**Round two: found the silent bug.** The model had been trained on the wrong 66 of 263 numbers in every frame.',
            '**Showed why a lower loss can mislead**: with guidance in the wrong place, the model learns to ignore the caption.',
            '**Built an evaluation that matches published work**: 0.617 for the released MDM model, against 0.611 in its paper.',
            '**Tested whether CLIP confusing left and right hurts the motion.** Two evaluators found no measurable effect.',
        ],
        skills: ['Diffusion models', 'PyTorch', 'CLIP', 'Evaluation design', 'Experiment design', 'Debugging'],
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
            '**Built Fundtrail**, a Next.js app and AWS lakehouse for investigating Bitcoin payments: look up an address, trace the money and see how groups behave. Its machine learning finds the change in a payment.',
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
