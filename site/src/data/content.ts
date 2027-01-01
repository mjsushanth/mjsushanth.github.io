// Generated from the old HTML pages and docs/COPY.md, so the wording stays verbatim.
import type { Lab, PageCopy, Card } from './types';

export const intro = "AI/ML engineer with an M.S. in Artificial Intelligence from Northeastern University (GPA 3.9) and industry experience across AI engineering solutions, financial ML, data platforms, BI and reporting. These days I build retrieval and agent systems that hold up on real data: <strong>document intelligence</strong>, <strong>RAG</strong> with traceable citations, multimodal retrieval, multi-agent LLM systems, and <strong>LangGraph</strong> orchestration with evaluation built in, plus computer vision projects from my M.S. I care most about the parts that make a system trustworthy: clean data, measured cost, and results that reproduce.";

export const pages: Record<string, PageCopy> = {
    "fundtrail": {
        "title": "Fundtrail: Bitcoin Flow Analytics on an AWS Lakehouse",
        "summary": "Fundtrail turns the public Bitcoin ledger into something a person can investigate. It reads a 2.2 TB public source, builds a year of payments into a Spark and Iceberg lakehouse, groups addresses with graph algorithms, trains a model that finds the change in a payment, and lets you follow money from payment to payment in a web app that shows the evidence behind each answer.",
        "bullets": [
            {
                "lead": "Ledger-Scale Lakehouse",
                "text": "Built an Apache Iceberg lakehouse over the 2.2 TB AWS Open Data Bitcoin source, read in place. A full year is 1.11 billion rows of transactions, inputs and outputs in 27.7 GB, backed by all-history indexes of 1.50 billion transactions and 1.57 billion addresses. In total it holds 6.8 billion rows across 49 tables."
            },
            {
                "lead": "Machine Learning: Change Detection",
                "text": "A Bitcoin payment often has two outputs, and one of them returns to the sender as change. I framed finding it as supervised classification and derived the labels in PySpark from later on-chain activity across 213.8 million transactions, with no manual annotation. Combining Spark MLlib gradient-boosted trees with rules raised coverage from 52% to 82% and accuracy from 95.9% to 98.2% over ten held-out weeks."
            },
            {
                "lead": "A Model That Can Say Nothing",
                "text": "Rebuilt the model in LightGBM with 258K labeled payments and 19 features, and let it abstain on uncertain cases. On 228K later payments from payers it had never seen, mean error fell from 6.8% with rules to 0.6%. The price was coverage, which fell from 86% to 76% on the strictest labels."
            },
            {
                "lead": "Model Serving",
                "text": "One ONNX model runs on AWS Lambda for live answers and on EMR Serverless for batch scoring of 9.8 million payments. I kept Lambda after k6 load tests and a SageMaker benchmark, because scoring took under 1 ms of a 0.6-second response."
            },
            {
                "lead": "Machine Learning Experiments",
                "text": "Tested graph neural networks, node embeddings, anomaly detection, calibration, drift and conformal alerts on public crypto and money laundering datasets. Boosted trees beat the best neural model on the same inputs (PR-AUC 0.788 against 0.687), and splitting by time instead of at random dropped F1 from 0.955 to 0.820, so the change model is tested only on later payments."
            },
            {
                "lead": "Spark Processing Design",
                "text": "Cut 100 GB of nested Parquet to 14.3 GB over a 180-day build by pruning columns and replacing text hashes with 64-bit keys, so following money becomes an integer join. Jobs use range partitioning, sorted files, broadcast semi-joins, adaptive shuffle sizing and S3 checkpoints, so losing a spare-capacity executor costs one round and not the whole job. I traced a slow 1.5-billion-transaction job through its event log and physical plan: replacing 531 checks per row with hash lookups cut CPU per row 19x in a 90-day benchmark, with run time down from 110 to 35 seconds."
            },
            {
                "lead": "Graph Clustering at Scale",
                "text": "Grouped 68.8 million addresses into 7.5 million groups from 103.5 million co-spend links. Plain label propagation had not converged after 20 rounds, so I replaced it with graph contraction plus union-find. On the 180-day graph that shrank 43.9 million edges to under 1 million, finished in 2 rounds and used about a quarter of the compute."
            },
            {
                "lead": "Incremental Graph Updates",
                "text": "Designed merge-only clustering in which every join is a permanent event with the transaction that caused it. New days update the groups without a rebuild, CoinJoin-shaped payments are left out, and joins between two large groups wait for review. A from-scratch recount compared 35.9 million addresses and found no differences."
            },
            {
                "lead": "Money Tracing and Exposure",
                "text": "Implemented forward tracing up to four payments deep with proportional (haircut) taint, which conserves value and accounts for all of it as unspent, paid in fees, past the hop limit or stopped by a rule. The same method measures value reaching other addresses from sanctions-listed ones."
            },
            {
                "lead": "Pattern Mining",
                "text": "Wrote a peel-chain detector that links each payment to the one spending its remainder, narrowing 5.2 million chains to 24,474 with round or equal amounts. A second search finds addresses that one payer paid the same amount on identical days, then repeats itself on 200 shuffled calendars to show how often chance alone would produce a match."
            },
            {
                "lead": "Investigation Product",
                "text": "Built a Next.js app for looking up any address or transaction, exploring money flows between groups, tracing funds, and comparing daily activity across 365 days. Charts explain how to read them, and outside names always carry their source."
            },
            {
                "lead": "AWS and Data Stack",
                "text": "Python, PySpark, Spark MLlib, LightGBM, ONNX, SQL, Apache Iceberg, Parquet, dbt, Amazon EMR Serverless, Athena, AWS Glue Data Catalog, S3, Lambda, Step Functions, ECS, EventBridge Scheduler, IAM, CloudWatch, CloudFront, Terraform, k6, Next.js, React, TypeScript, GitHub Actions with OIDC."
            },
            {
                "lead": "Reliable Releases",
                "text": "Orchestrated runs with a 40-state Step Functions workflow and a write-audit-publish gate of 26 data checks, tested against 16 deliberately damaged copies of a real day. The site reads one versioned release, and in a drill the rollback took 6 seconds and passed all 20 known-answer checks. Compute stops between runs, leaving about $4.24 a month in storage."
            },
            {
                "lead": "Performance Engineering",
                "text": "Served lookups straight from sorted Parquet on S3 with no database. In a test of 2,000 random lookups none failed, with medians of 420 to 503 ms for transactions and 506 to 694 ms for addresses. Under a k6 load test at over twice its capacity, load shedding held p95 latency at 428 ms for the 68% of requests served, with no server errors. Main pages load at a median of 89 to 204 ms and a large group page in 494 ms. More than 3,200 Python tests and about 990 TypeScript tests cover the system."
            }
        ],
        "technical": [],
        "resources": []
    },
    "ai-claims-investigator": {
        "title": "AI Claims Investigator: LLM Triage and Review for Insurance Fraud Investigators",
        "summary": "An AI-first case review product for long-term care fraud teams. An LLM triages each case in the fraud engine's daily queue with a risk level, recommended next actions and an explanation grounded in the evidence, and the investigator questions it, overrules it and decides. The first version was built in Python with the Claude and OpenAI APIs. The live one runs on AWS, with models on Amazon Bedrock and a React front end.",
        "bullets": [
            {
                "lead": "Product Discovery",
                "text": "Ran five rounds of tough requirements questioning (34 questions), which became 45 recorded design decisions. Reframed the product as triage of an already-suspicious queue instead of re-detection, and replaced \"bulk clear\" with lean group review and random spot checks."
            },
            {
                "lead": "Schema-Enforced LLM Pipeline",
                "text": "Typed steering objects generate the prompt, the JSON schema and the checks from one source, so they can't drift apart. Constrained decoding on Anthropic and OpenAI limits every decision to a fixed answer set: 11 action IDs and 15 closed-set fields."
            },
            {
                "lead": "Verification and Repair",
                "text": "Code checks each answer after it's generated: actions must fit the risk level, placeholders must resolve and no number may be invented, with one automatic repair before an explicit failure. All 251 assessment calls returned a valid, checked result, about 10% after one repair."
            },
            {
                "lead": "Domain Steering",
                "text": "Turned 8 public regulatory and industry sources (CMS, HHS OIG, the Coalition Against Insurance Fraud) into 6 editable steering files: vocabulary, data dictionary, action catalog, interpretation, rubric and decision registry. Each interpretation is marked as sourced or assumed, so analysts can steer the AI without code changes."
            },
            {
                "lead": "Queue Intelligence",
                "text": "Compares each signal against referrals with the same flags, so a value reads in context instead of in isolation. Lower-priority cases with matching profiles are grouped for review with seeded spot checks, and data problems such as a shared claim number become notices for the data team, not fraud findings."
            },
            {
                "lead": "Investigator Workspace",
                "text": "A case-level AI assistant can escalate to a deeper model when a question needs more reasoning. What-if tests run through the same pipeline but are stored apart from the official record, and the investigator records a verdict, disagreement reasons and a disposition that only a human can set."
            },
            {
                "lead": "Audit and Learning Loop",
                "text": "A versioned casebook keeps an append-only event trail, fingerprints the case data and steering so outdated assessments are flagged, and logs tokens and spend per call. Investigator disagreements become lessons that a lead approves and the AI sees on similar cases."
            },
            {
                "lead": "Evaluation, Cost and Deployment",
                "text": "A full live re-run of the queue cost $0.10 with one repair. A feature on/off test made 84 calls with 0 failures, using repeated runs to separate real effects from model noise, and scaling is estimated at about $70 per 100,000 cases with batching and caching. Ports-and-adapters architecture, 600+ tests and Docker."
            }
        ],
        "technical": [],
        "resources": []
    },
    "finsights": {
        "title": "FinSights: Production-Grade Financial Intelligence System",
        "summary": "Hybrid RAG system over SEC 10-K filings that pairs structured KPI lookup with semantic retrieval across 614,647 sentence embeddings (25 companies, 2006-2025), returning answers cited to exact filing sentences. Deployed on AWS Fargate at $0.014/query with a $0.29/month idle floor and no managed database.",
        "bullets": [
            {
                "lead": "Two-Supply-Line Architecture",
                "text": "A shared entity adapter (CIK, name, ticker, fuzzy fallback) feeds a structured KPI lookup (9,260 facts, 97 metrics) and semantic retrieval, converging into one Bedrock Claude Haiku synthesis cited to filing sentences"
            },
            {
                "lead": "Corpus Pipeline",
                "text": "Scored company selection and stratified sampling of 71M sentences in 47s, six-stage incremental EDGAR ingestion, and a re-embed from 203K to 614K vectors across two providers with checkpoint/resume, 1,850 vectors/min, $2.21 total"
            },
            {
                "lead": "Retrieval Design",
                "text": "Haiku generates 2-4 query rephrasings at $0.0001, filtered and global searches merge by lowest distance, hits expand by ±3 sentences, and metadata pushdown cuts query cost 50% with provenance kept on every hit"
            },
            {
                "lead": "Evaluation",
                "text": "Three gold tiers plus a 31-question business suite score 82% Hit@5 and 0.826 BERTScore; reranking cut cost 32% and context 61% but was rejected after 5 of 10 held-out answers got worse"
            },
            {
                "lead": "Query-Bridge Stream Orchestrator",
                "text": "A background worker thread pushes stage and token events into a queue that the endpoint drains as server-sent events, so first byte arrives in 4.3ms against 8.96s total processing"
            },
            {
                "lead": "Latency Profiling and Caching",
                "text": "Splitting the retrieval timer showed variant generation (1,990ms) outweighing S3 retrieval (1,465ms), so planned concurrent retrieval was dropped; caching components cut a 1,165ms cold build to 0ms and a threadpool handler keeps /health responsive mid-query"
            },
            {
                "lead": "Fargate Deployment",
                "text": "ARM64 task sized to 1 vCPU / 3 GB from a measured 1,220 MiB peak, backend and frontend sharing one task with no load balancer or NAT gateway, and one-command up and destroy from the repository alone"
            },
            {
                "lead": "Measured Cost Economics",
                "text": "Real AWS rates ($0.06/GB-month vector storage, $0.20/GB ingest, $0.03238/vCPU-hour) give a $0.29/month idle floor and $3.80 to $12.40 for a light to heavy month, with Bedrock inference the whole spread"
            }
        ],
        "technical": [],
        "resources": [
            {
                "label": "Full Documentation",
                "href": "https://github.com/Finsights-MLOps/FinSights/blob/main/README.md"
            },
            {
                "label": "GitHub Repository",
                "href": "https://github.com/Finsights-MLOps/FinSights"
            },
            {
                "label": "Slide Deck",
                "href": "https://mjsushanth.github.io/FinSights/"
            }
        ]
    },
    "text-to-pose": {
        "title": "Text-to-Pose: Taking a Text-to-Motion Pipeline Apart",
        "summary": "Two rounds of research on turning a sentence into a human pose. In round one I built a CLIP-conditioned diffusion model from scratch. In round two I went back and took it apart: what was broken, what the standard scores can really show, and whether the text encoder's blind spots reach the motion.",
        "bullets": [
            {
                "lead": "Round One: The Model",
                "text": "Built a CNN-Transformer UNet in PyTorch that denoises a 22-joint pose, guided by CLIP text embeddings through cross-attention, with bone-length losses and a 1000-step noise schedule. The training loss fell, but I had no measure of whether the poses were any good."
            },
            {
                "lead": "Round Two: Finding the Bug",
                "text": "Each frame of the dataset holds 263 numbers, and round one had read the wrong 66 of them. Nothing crashed. It showed up when I checked that a bone should keep its length from frame to frame."
            },
            {
                "lead": "Guidance in the Wrong Place",
                "text": "Round one mixed guidance into the training loss. I rebuilt that setup and showed the model learns to ignore the caption while its loss looks better than the correct version's."
            },
            {
                "lead": "An Evaluation I Could Trust",
                "text": "Built a scoring harness and ran the released MDM model through it on 4,640 generated motions. It scored 0.617 on R-Precision against 0.611 in the paper, and I ran a second, independent evaluator beside it as a cross-check."
            },
            {
                "lead": "Does CLIP Know Left From Right?",
                "text": "Barely. Sentences that differ only by left or right sit closer together in CLIP than sentences that differ by another word. I then tested whether that hurts the generated motion, and both evaluators found no measurable effect."
            },
            {
                "lead": "How Far to Trust the Scores",
                "text": "Measured the noise floor of the usual metrics. FID between two sets of real motion should be near zero, yet it read 1.577 with 128 samples a side and 0.109 with 2,000."
            }
        ],
        "technical": [
            "Spatial probe: Cohen's d of 0.995 with 40 pairs per group, and 57.6% of 24,503 captions use spatial words",
            "Evaluator check: scores real motions at 0.797 R-Precision top-3, the published reference value",
            "Caption truncation: cutting captions to the first action, as round one did, dropped R-Precision from 0.8013 to 0.6563",
            "Seed noise: changing only the seed moved R-Precision from 0.2969 to 0.3438 on 128 samples, the same size as the effect being tested",
            "Small retrain: a 17.9M-parameter MDM trained for 3,000 steps scored 3.17x chance on 128 held-out captions",
            "Laptop training: about 10x faster per step on Apple's GPU than on CPU, after fixing three device bugs"
        ],
        "resources": [
            {
                "label": "Round One Design",
                "href": "https://github.com/mjsushanth/CLIP-Conditioned-Diffusion-T2Pose-Generation/blob/main/DESIGN_README.md"
            },
            {
                "label": "Round One Report",
                "href": "https://github.com/mjsushanth/CLIP-Conditioned-Diffusion-T2Pose-Generation/blob/main/RESEARCH_README.md"
            },
            {
                "label": "Round One Repository",
                "href": "https://github.com/mjsushanth/CLIP-Conditioned-Diffusion-T2Pose-Generation"
            },
            {
                "label": "Round Two Findings",
                "href": "https://github.com/mjsushanth/T2P-motion-gen-redo/blob/main/RESULTS.md"
            },
            {
                "label": "Round Two Repository",
                "href": "https://github.com/mjsushanth/T2P-motion-gen-redo"
            },
            {
                "label": "Slide Deck",
                "href": "https://mjsushanth.github.io/T2P-motion-gen-redo/"
            }
        ]
    },
    "socraitic": {
        "title": "SocrAItic Circle: Multi-Agent LLM Debate & Evaluation",
        "summary": "SocrAItic Circle is a multi-agent LLM debate framework where agents prepare, rebut, and are scored by judge modules built on argumentation theory. It was later rebuilt as a fully local LangGraph and MCP system, with hybrid-retrieval evidence grounding and failure-mode instrumentation that caught nine silent defects.",
        "bullets": [
            {
                "lead": "Adversarial Preparation",
                "text": "An invisible preparation phase lets agents check evidence, map arguments and anticipate weaknesses before the visible rounds, with persistent memory that mirrors how human debaters research."
            },
            {
                "lead": "Seven-Dimension Judges",
                "text": "Judge modules grounded in Toulmin's Model, Pragma-Dialectical Theory and the Elaboration Likelihood Model score seven weighted dimensions. Argument quality improved across the board, most on strategic merit (44%) and logical consistency (37%)."
            },
            {
                "lead": "YAML Orchestration",
                "text": "Prompts and phase guidance live in YAML, separate from code, so theoretical frameworks can be swapped without code changes. This gave 15-20x faster iteration."
            },
            {
                "lead": "Multi-Phase Debate Flow",
                "text": "Debates run through preparation, targeted adversarial rebuttal and meta-consensus evaluation, with the judges' perspectives combined by weighted multi-dimensional scoring."
            },
            {
                "lead": "Ollama Local Deployment",
                "text": "Runs heterogeneous local models (Mixtral, DeepSeek R1, Phi4, Llama 3.1), with hierarchical storage for debate histories, experiment configs and prompt versions."
            },
            {
                "lead": "Graph Orchestration",
                "text": "A LangGraph state machine with 13 nodes feeds 16 parallel judge tasks through gate, cycle and Send fan-out patterns. Checkpoint resume was proven against a forced crash."
            },
            {
                "lead": "MCP Protocol Layer",
                "text": "Two MCP servers expose 9 tools and 7 resources, with stdio and HTTP transport equivalence proven live. HTTP overhead measured about 1.5x, against 194x for a cold stdio subprocess."
            },
            {
                "lead": "MLX Memory Residency",
                "text": "Debaters and judges are never loaded at the same time, so about 34 GB of model weights fit in 24 GB of memory. Prompt caching and batch_generate were measured and rejected."
            },
            {
                "lead": "Hybrid Evidence Retrieval",
                "text": "BM25, dense embeddings and RRF fusion over 14,195 documents compress about 8,262 retrieved tokens to about 150 per debater. On nDCG@10, hybrid retrieval lost narrowly to plain BM25 (0.6334 vs 0.6413)."
            },
            {
                "lead": "Failure-Mode Instrumentation",
                "text": "Every generation is classified at the model boundary (EMPTY, TRUNCATED, MARKER_LEAK, PARSE_FAIL), which caught 9 defects that ran cleanly but produced wrong output. 63 of 70 pre-registered gates passed."
            }
        ],
        "technical": [
            "Judge weights: logical consistency 0.25, factual accuracy 0.20, rhetorical effectiveness 0.15, strategic merit 0.15, ethical conduct 0.10, belief-shift potential 0.10, audience engagement 0.05",
            "Argument quality gains: strategic merit 44%, logical consistency 37%, rhetorical effectiveness 19%, factual accuracy 16%",
            "Model residency: debaters 17.2 GB and judges 16.6 GB, never loaded together",
            "Rejected optimizations: prompt caching (-5.2% TTFT) and batch_generate (3 failures across 2 architectures)",
            "LangGraph recursion limit derived in code: 72 for a 5-round debate",
            "Anomaly classes: EMPTY, TRUNCATED, MARKER_LEAK, PARSE_FAIL, DIMENSION_MISMATCH",
            "Validity gates: temperature-0 paired ablations, with a run voided on identical transcript hashes across arms or zero citations with evidence enabled",
            "Codebase: 8,481 lines, 89 tests, ruff-clean, 4 executed notebooks, 15 documentation guides, 26-entry decision log"
        ],
        "resources": [
            {
                "label": "Multi_Agent_LLM_Debater Repository",
                "href": "https://github.com/mjsushanth/Multi_Agent_LLM_Debater/blob/main/README.md"
            },
            {
                "label": "mlx-debate-lab Repository",
                "href": "https://github.com/mjsushanth/mlx-debate-lab"
            },
            {
                "label": "The Nine Defects (LANDMINES.md)",
                "href": "https://github.com/mjsushanth/mlx-debate-lab/blob/main/docs/LANDMINES.md"
            },
            {
                "label": "Slide Deck",
                "href": "https://mjsushanth.github.io/mlx-debate-lab/"
            }
        ]
    },
    "multiview-3d": {
        "title": "Multi-View 3D Scene Analysis on ETH3D",
        "summary": "A 10k+ line pipeline that finds, checks and tracks matching points across photos of one scene, using the ETH3D dataset. This is the stage a 3D reconstruction stands on: if the matches are wrong, the model of the scene is wrong too.",
        "bullets": [
            {
                "lead": "Feature Extraction",
                "text": "Extracted 1.01 million SIFT features from 18 photos of a courtyard at 25.7 megapixels each, about 56,000 per photo."
            },
            {
                "lead": "Matching and Geometric Checks",
                "text": "Matched features with a FLANN KD-tree and Lowe's ratio test, then kept only the matches that agree with one camera geometry, using RANSAC on the fundamental matrix. Of the candidates, 3,281 matches over 17 photo pairs survived."
            },
            {
                "lead": "Multi-View Tracks",
                "text": "Linked the surviving matches into 438 tracks, each following the same physical point across 3.5 photos on average, with quality scores for every pair."
            },
            {
                "lead": "Image Preprocessing",
                "text": "Wrote the RGB to XYZ to LAB conversion by hand in PyTorch, then applied local contrast (CLAHE) and bilateral filtering to the brightness channel before detecting features."
            },
            {
                "lead": "COLMAP Hand-Off",
                "text": "Wrote my own keypoints, descriptors and two-view geometry into a COLMAP database, which passed validation with all 18 photos. The project ends there: the 3D reconstruction itself did not complete."
            },
            {
                "lead": "What I Would Do Next",
                "text": "Pair selection was designed around camera poses and view overlap, but the recorded run only matched neighbouring photos. The next steps are matches between far-apart views and a score against ETH3D's laser scans."
            }
        ],
        "technical": [
            "Matcher: FLANN with 5 trees and 50 checks, ratio test at 0.85",
            "RANSAC: 10 px threshold, 0.99 confidence, 2,000 iterations",
            "SIFT: no feature cap, 3 octave layers, contrast 0.04, edge 10, sigma 1.6",
            "Outputs: HDF5 and JSON files per scene with intrinsics, poses, features and match statistics"
        ],
        "resources": [
            {
                "label": "Implementation Flow",
                "href": "https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330/blob/main/IMPLEMENTATION_README.md"
            },
            {
                "label": "Full Report (PDF)",
                "href": "https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330/blob/main/Multi-View%20Scene%20Correspondence%20-%20Report.pdf"
            },
            {
                "label": "GitHub Repository",
                "href": "https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330"
            }
        ]
    },
    "protein-prediction": {
        "title": "Protein Structure Prediction",
        "summary": "Predicts whether each part of a protein is a helix, a sheet or a coil, from its amino acid sequence. I compared four kinds of model on the CB513 benchmark (514 proteins), and the CRF I designed features for reached 67.17% accuracy.",
        "bullets": [
            {
                "lead": "Multi-Architecture Comparison",
                "text": "Compared an HMM with mixture-of-Gaussians emissions, a CRF with engineered features, an SVM on 533-dimensional evolutionary profiles (74.91% accuracy, the highest) and a BiLSTM (67.34%)."
            },
            {
                "lead": "Feature Engineering",
                "text": "Designed a 39,900-dimensional feature space from PSSM conservation scores, position-specific amino acid profiles, and 22 specialized β-sheet features capturing N→N+3 residue dependencies."
            },
            {
                "lead": "CRF Implementation",
                "text": "Reached balanced predictions across the three shapes (helix, sheet, coil: 0.364, 0.289, 0.347). Realistic transitions between shapes came out of training without being enforced."
            },
            {
                "lead": "Architectural Analysis",
                "text": "Showed why the generative HMM failed: it collapsed into predicting almost only coil, even with adaptive balancing. The CRF avoided this by learning from features that reach across the sequence."
            },
            {
                "lead": "Evaluation Framework",
                "text": "Scored each shape separately with F1 and confusion matrices, since overall accuracy hides a model that ignores one shape."
            }
        ],
        "technical": [
            "CRF per-class F1: helix 70.5%, sheet 63.7%, at 67.17% overall accuracy against the roughly 70% benchmark",
            "CRF feature space: 258 dimensions per residue (45 base, 24 beta-sheet, 189 context from a 13-position window)",
            "Learned transition stability: helix to helix 0.91, sheet to sheet 0.67, coil to coil 0.39",
            "HMM collapse: coil probability drifted from 0.989 to 0.996 despite adaptive balance thresholds of 0.016 to 0.047"
        ],
        "resources": [
            {
                "label": "Full Report (PDF)",
                "href": "https://github.com/mjsushanth/ML_Protein_Structure_Prediction/blob/main/Report%20-%20Protein%20Struct%20Prediction%20HMM%2C%20CRF%2C%20LSTM%2C%20ML.pdf"
            },
            {
                "label": "GitHub Repository",
                "href": "https://github.com/mjsushanth/ML_Protein_Structure_Prediction"
            }
        ]
    },
    "late-interaction": {
        "title": "Vision-Language Late-Interaction Retrieval with LoRA",
        "summary": "A ColBERT-style late-interaction retrieval system that pairs ViT patch tokens with CLIP text tokens through a learned projection, fine-tuned with LoRA on 1,500 Flickr8k image-caption pairs. Query tokens are scored against image patches with MaxSim and trained with a symmetric InfoNCE loss.",
        "bullets": [
            {
                "lead": "Multi-Vector Architecture",
                "text": "Pairs 196 ViT-base/patch16 patch tokens per image with per-token CLIP text embeddings through a learned 512-d to 768-d projection. MaxSim scores each query token against its best-matching patch, tying words to image regions."
            },
            {
                "lead": "Parameter-Efficient Fine-Tuning",
                "text": "LoRA adapters on the ViT attention layers train only 1.3M of 87M parameters, keeping the pretrained spatial understanding while shifting patch features toward the CLIP text space."
            },
            {
                "lead": "Contrastive Training",
                "text": "Trained with symmetric InfoNCE over the full batch-by-batch similarity matrix, cutting the loss by 38% (0.858 to 0.534)."
            },
            {
                "lead": "Interpretability",
                "text": "Token-to-patch MaxSim heatmaps show where each word looks, such as \"dog\" lighting up dog regions and \"sunlight\" bright areas. t-SNE of the pooled embeddings shows distinct image and text clusters."
            }
        ],
        "technical": [
            "Images: 224x224 input split into 196 patch tokens of 768-d (ViT-base/patch16)",
            "Projection: CLIP text space 512-d mapped to ViT space 768-d",
            "LoRA: rank 16, alpha 32, dropout 0.05 on ViT qkv and proj modules, 1.3M of 87M parameters trainable (1.49%)",
            "Training: 30 epochs, AdamW (lr 3e-5, weight decay 1e-2), ReduceLROnPlateau (patience 3), gradient clipping at 1.0, early stopping (patience 6)",
            "Loss: symmetric InfoNCE 0.858 to 0.534, against a random baseline of log(8) ≈ 2.08",
            "Score separation on 8-sample test batches: matched pairs 0.20 to 0.27, mismatches below 0.15"
        ],
        "resources": [
            {
                "label": "Full Notebook",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/blob/main/Late_Interaction_MVR_PEFT_LoRA/notebooks/01_MaxSimMVR_ViT_LoRA_Lab.ipynb"
            },
            {
                "label": "GitHub Repository",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/tree/main/Late_Interaction_MVR_PEFT_LoRA"
            },
            {
                "label": "Technical Documentation",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/blob/main/Late_Interaction_MVR_PEFT_LoRA/README.md"
            }
        ]
    },
    "artist-classification": {
        "title": "Artist Classification",
        "summary": "Can a computer tell who painted a picture? I compared classic computer vision, deep networks and autoencoders on 8,774 paintings by 50 artists.",
        "bullets": [
            {
                "lead": "Classic Vision Pipeline",
                "text": "Turned each painting into a histogram of 500 visual words built from SIFT features, with texture patterns (LBP) added, and classified it with an SVM. The visual words alone reached 47.2% over 50 artists."
            },
            {
                "lead": "Deep Networks",
                "text": "ResNet-50 reached 39.84% and VGG-16 38.26% on all 50 artists, and 58.64% and 54.69% on a smaller set of 11 artists. With this little data, the classic features held up better."
            },
            {
                "lead": "Adding Context",
                "text": "Adding each painter's genre to the SVM lifted accuracy to 89.2% (macro F1 0.831). Much of that gain comes from the genre label and not from the picture, so it shows the value of context more than of the vision model."
            },
            {
                "lead": "Autoencoder Study",
                "text": "Designed convolutional autoencoders at 128 and 224 pixels, then grouped their features with k-means, Gaussian mixtures and hierarchical clustering on 2,660 paintings by 5 artists. The best result was 31%."
            },
            {
                "lead": "Why the Autoencoders Fell Short",
                "text": "They kept the colours and layout and blurred away the brushwork, which is the part that tells painters apart. A low reconstruction error did not mean useful features."
            },
            {
                "lead": "Where Mistakes Happen",
                "text": "Most errors were between 19th century French painters with similar impressionist styles."
            }
        ],
        "technical": [],
        "resources": []
    },
    "satellite-change-detection": {
        "title": "OSCD Sentinel-2 Satellite Change Detection",
        "summary": "A side project I pursued in depth to learn remote sensing from first principles: change detection on Sentinel-2 bitemporal imagery, pairing classical baselines with a compact Siamese U-Net. Every threshold is chosen on validation data alone, and every claim is labeled VERIFIED or UNVERIFIED, including four early claims that were later corrected on the record.",
        "bullets": [
            {
                "lead": "Dataset Provenance & Licensing",
                "text": "Sourced OSCD and LEVIR-CD directly from their original providers and tracked each dataset's licence explicitly. LEVIR-CD is characterized but kept out of training to respect its stricter terms."
            },
            {
                "lead": "Classical Detection Baselines, Built From Scratch",
                "text": "Built absolute-difference, Change Vector Analysis and PCA-K-means detectors, plus spectral-index variants. They set a classical floor of F1 0.237 before any learned model enters the comparison."
            },
            {
                "lead": "Learned Architecture on Laptop-Scale Hardware",
                "text": "A ~269k-parameter Siamese U-Net (shared encoder, absolute-difference fusion, weighted BCE plus soft Dice loss) reaches mean F1 0.378 across 4 seeds on a single machine with no GPU cluster. That is about 1.6x the classical floor."
            },
            {
                "lead": "Threshold-Honest Evaluation Protocol",
                "text": "Thresholds are chosen on the validation split only, and whole-image metrics are computed after stitching tiles back together. Results are reported per seed as a range (1.43x to 1.71x) rather than one number."
            },
            {
                "lead": "Radiometric Nuisance Characterization",
                "text": "Found that brightness drift between image dates (roughly -654 to +609 DN) is as large as the real change signal. A label-free correction for it lifted classical mean AUC from 0.660 to 0.830 across six detectors."
            },
            {
                "lead": "Statistical Power Analysis",
                "text": "Measured spatial autocorrelation of 24x to 270x across tiles, which puts the effective sample size closer to 1,192 than the raw tile count. Most computer-vision projects skip this check."
            },
            {
                "lead": "Label-Free Quantification Program",
                "text": "Named the open problem as calibrated, label-free change-rate prediction, then tested strategies from the quantification literature against it, including Median Sweep."
            },
            {
                "lead": "Adversarial Self-Verification",
                "text": "Four of the project's own claims were later overturned and corrected on the record. The project is backed by 135 tests, including 5 deliberately failing tripwires that catch regressions."
            }
        ],
        "technical": [],
        "resources": [
            {
                "label": "GitHub Repository",
                "href": "https://github.com/mjsushanth/oscd-sentinel2-change-detection"
            },
            {
                "label": "Landmines & Failure Modes",
                "href": "https://github.com/mjsushanth/oscd-sentinel2-change-detection/blob/main/docs/LANDMINES.md"
            },
            {
                "label": "Full Documentation",
                "href": "https://github.com/mjsushanth/oscd-sentinel2-change-detection/blob/main/README.md"
            }
        ]
    },
    "data-engineering": {
        "title": "Data Platform & Analytics Engineering",
        "summary": "Built the finance and operations data platform end to end at Innova Solutions, from the enterprise data warehouse and ETL to entity resolution, Power BI models and CI/CD. It fed FP&A and SG&A reporting for executives and producers across multiple business units.",
        "bullets": [
            {
                "lead": "Enterprise Data Warehouse",
                "text": "Built and operated an Oracle Autonomous Data Warehouse integrating 8+ systems, including Bullhorn, Oracle EBS, Hiregenics, JobDiva and the Coupa API, with 25+ PL/SQL procedures across 40+ star-schema tables. Talend orchestration is driven by metadata, with trigger-based change data capture. SCD Type 2 tracks how dimensions change over time."
            },
            {
                "lead": "Entity Resolution and Data Quality",
                "text": "Reconciled employee, producer, client and assignment identities across six systems that share no keys, using 6+ fuzzy matching patterns with collision review to reach 88% accuracy. Automated validation, duplicate detection and cross-system ID reconciliation cut manual verification work. I also ran a data-quality loop with the owner of the JobDiva feed, returning row-level evidence that drove fixes at the source."
            },
            {
                "lead": "Working With the Business",
                "text": "Was the technical point of contact for finance, sales leadership and acquired-brand teams, turning business asks into metric definitions, data contracts and pipelines. Led status reporting and change-control reviews for the FP&A programs, and partnered with client-side audit teams."
            },
            {
                "lead": "Revenue Attribution",
                "text": "Designed revenue-crediting and amortization rules, including dual-path PnL attribution, so revenue is not double-counted when one placement touches several producers and teams."
            },
            {
                "lead": "BI Delivery and Dashboards",
                "text": "Delivered 11+ finance and operations programs, including QBRs, Producer Commission, DSO and SG&A reporting, using Python, Talend, PL/SQL, Oracle ADW and Power BI. Built 25+ dashboards carrying 300+ KPIs and automated margin and audit workflows, saving 70+ hours a month."
            },
            {
                "lead": "Forecasting and Eligibility Logic",
                "text": "Built DAX YTD actuals and projection forecasts with multi-level attribution. Also built a ranking eligibility engine that scores GP projections, new placements and total starts against thresholds for compensation decisions."
            },
            {
                "lead": "CI/CD and Team Leadership",
                "text": "Introduced CI/CD upgrades that cut deployment time by 50%. Mentored sub-teams of 2 to 4 people, conducted 35+ interviews and earned the Innova Idol Award as a top performer."
            }
        ],
        "technical": [
            "Semantic models: 40+ tables, 187 relationships, 354 measures",
            "Data quality layer also covers role classification with tenure and designation mapping"
        ],
        "resources": [],
        "role": "Data Engineer",
        "company": "Innova Solutions",
        "dates": "December 2019 to November 2021"
    },
    "financial-ml": {
        "title": "Financial Machine Learning",
        "summary": "Built production ML for finance and operations at Innova Solutions, covering attrition, collections, payment timing, rate guidance and anomaly detection. Models were developed in Python with XGBoost, scikit-learn, PyTorch and Optuna on governed, point-in-time datasets.",
        "bullets": [
            {
                "lead": "Governed ML Pipelines",
                "text": "Designed and validated ML pipelines for assignment attrition, AR/UBR collections, invoice payment timing and financial risk, with point-in-time features, leakage controls, traceability and retraining checks built in."
            },
            {
                "lead": "Attrition Hazard Model and Calibration",
                "text": "Modeled assignment attrition as a discrete-time XGBoost hazard model, improving two-month AUC from 0.56 to 0.71 for redeployment planning. Live assignments are scored monthly, and 77% of those flagged in the top decile ended, against a base rate of about 29%. Isotonic calibration makes the scores usable as probability estimates for redeployment analysis, beyond ranking."
            },
            {
                "lead": "Rate and Margin Guidance",
                "text": "Developed XGBoost quantile models for rate and margin guidance from quote-time features, replacing a flat markup with rate bands for each deal. The average miss fell from $6.72/hr to $3.65/hr. Coverage was 81.2% against an 80% prediction-interval target."
            },
            {
                "lead": "Late-Payment and Cash-Timing Models",
                "text": "Built a late-payment classifier for AR/UBR collections from monthly accounts-receivable snapshots, reducing late-payment probability error by 32%. A cash-timing hazard model on the same snapshots ranks next-month payers at 0.7958 AUC. I added call lists ordered by exposure and a stalled-invoice flag covering $3.6M of stuck receivables."
            },
            {
                "lead": "Deal Pricing Review",
                "text": "Ranked past deals by pricing percentile to surface underpriced segments, pay tiers and accounts."
            },
            {
                "lead": "Anomaly Detection",
                "text": "Developed anomaly detection on expenditure and assignment data using deterministic controls, Isolation Forest and autoencoders. It surfaced 45,685 lines representing $37.17M in revenue against near-zero pay."
            }
        ],
        "technical": [],
        "resources": [],
        "role": "Data & Machine Learning Engineer",
        "company": "Innova Solutions",
        "dates": "December 2021 to November 2023"
    }
};

export const cards: Record<string, Card> = {
    "finsights": {
        "summary": "Hybrid RAG over SEC 10-K filings: structured KPI lookup plus semantic search across 614K sentence embeddings, streamed from AWS Fargate at $0.014 per query with answers cited to exact filing sentences.",
        "links": [
            {
                "label": "Documentation",
                "href": "https://github.com/Finsights-MLOps/FinSights/blob/main/README.md"
            },
            {
                "label": "Repository",
                "href": "https://github.com/Finsights-MLOps/FinSights"
            },
            {
                "label": "Deck",
                "href": "https://mjsushanth.github.io/FinSights/"
            }
        ]
    },
    "text-to-pose": {
        "summary": "Two rounds of research on turning text into human poses: a diffusion model built from scratch, then a careful study of what was broken and what the scores can show.",
        "links": [
            {
                "label": "Model Repository",
                "href": "https://github.com/mjsushanth/CLIP-Conditioned-Diffusion-T2Pose-Generation"
            },
            {
                "label": "Evaluation Repository",
                "href": "https://github.com/mjsushanth/T2P-motion-gen-redo"
            },
            {
                "label": "Deck",
                "href": "https://mjsushanth.github.io/T2P-motion-gen-redo/"
            }
        ]
    },
    "socraitic": {
        "summary": "Multi-agent LLM debate framework with judges built on argumentation theory, rebuilt as a local LangGraph and MCP system. Hybrid retrieval grounds the evidence, and failure-mode instrumentation caught nine silent defects.",
        "links": [
            {
                "label": "Debater Repository",
                "href": "https://github.com/mjsushanth/Multi_Agent_LLM_Debater"
            },
            {
                "label": "mlx-debate-lab Repository",
                "href": "https://github.com/mjsushanth/mlx-debate-lab"
            },
            {
                "label": "Deck",
                "href": "https://mjsushanth.github.io/mlx-debate-lab/"
            }
        ]
    },
    "multiview-3d": {
        "summary": "Finds, checks and tracks matching points across photos of a scene on ETH3D, with RANSAC validation and a COLMAP database at the end.",
        "links": [
            {
                "label": "Implementation",
                "href": "https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330/blob/main/IMPLEMENTATION_README.md"
            },
            {
                "label": "Report",
                "href": "https://github.com/mjsushanth/MultiView_Image_Analysis_CS5330/blob/main/Multi-View%20Scene%20Correspondence%20-%20Report.pdf"
            }
        ]
    },
    "protein-prediction": {
        "summary": "HMM, CRF and BiLSTM models for protein secondary structure prediction on the CB513 benchmark. The CRF reached 67% accuracy using evolutionary features and specialized β-sheet features.",
        "links": [
            {
                "label": "Report",
                "href": "https://github.com/mjsushanth/ML_Protein_Structure_Prediction/blob/main/Report%20-%20Protein%20Struct%20Prediction%20HMM%2C%20CRF%2C%20LSTM%2C%20ML.pdf"
            }
        ]
    },
    "late-interaction": {
        "summary": "ColBERT-style retrieval that pairs ViT patch tokens with CLIP text tokens through a learned projection, fine-tuned with LoRA on 1,500 Flickr8k pairs. MaxSim scoring with symmetric InfoNCE cut the training loss by 38%.",
        "links": [
            {
                "label": "Repository",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/tree/main/Late_Interaction_MVR_PEFT_LoRA"
            },
            {
                "label": "Notebook",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/blob/main/Late_Interaction_MVR_PEFT_LoRA/notebooks/01_MaxSimMVR_ViT_LoRA_Lab.ipynb"
            }
        ]
    },
    "artist-classification": {
        "summary": "Classic computer vision, CNNs and autoencoders compared on 8,774 paintings by 50 artists.",
        "links": []
    },
    "data-engineering": {
        "summary": "Built the enterprise data warehouse (40+ star-schema tables) and entity resolution across six systems at 88% accuracy. Delivered 25+ Power BI dashboards with 300+ KPIs, saving 70+ hours a month, and cut deployment time 50% with CI/CD.",
        "links": []
    },
    "financial-ml": {
        "summary": "Production ML for finance and operations: an attrition hazard model that lifted AUC from 0.56 to 0.71, rate guidance, collections and payment-timing models, and anomaly detection that surfaced $37.17M in revenue against near-zero pay.",
        "links": []
    },
    "satellite-change-detection": {
        "summary": "A side project pursued in depth for learning remote sensing from first principles. A Siamese U-Net is compared against classical baselines and reaches about 1.6x their F1.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/oscd-sentinel2-change-detection"
            }
        ]
    }
};

export const labs: Lab[] = [
    {
        "title": "Airflow, Docker and Qdrant RAG Ingestion Lab",
        "text": "A multi-service Docker Compose stack running a 5-task Airflow DAG into Qdrant, plus a parquet sharding pass that compressed 44GB of files into a 1.5GB, 71M-row table.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/tree/main/Airflow_Docker_VDB_Lab"
            }
        ]
    },
    {
        "title": "DNA Pattern Matching: EPMSPP and Ukkonen Suffix Trees",
        "text": "Java implementations of EPMSPP and Ukkonen's suffix tree, benchmarked against KMP, Boyer-Moore, Rabin-Karp and Aho-Corasick on DNA sequences up to 100M base pairs.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/Pattern-Matching-With-EPMSPP-Ukkonen-Algorithms"
            }
        ]
    },
    {
        "title": "ML, DL and CV Learning Experiments",
        "text": "A long-running practice repo with from-scratch Transformer reconstruction labs (encoder, decoder-only, encoder-decoder and ViT) in MLX and PyTorch, plus LangGraph agent fundamentals.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/ml-dl-cv-learning-exp"
            }
        ]
    },
    {
        "title": "ML-Serving with GitHub CI/CD and AWS Lambda",
        "text": "An end-to-end ML deployment workflow that uses GitHub Actions, AWS Lambda and SAM for serverless model serving.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/tree/main/CICD_ML_Infr_Lambda"
            }
        ]
    },
    {
        "title": "Optuna and MLFlow with Synthetic Time-Series",
        "text": "Hyperparameter optimization and experiment tracking with Optuna and MLflow on synthetic time-series data.",
        "links": [
            {
                "label": "Source Code",
                "href": "https://github.com/mjsushanth/mlops-labs-portfolio/tree/main/MLFlow_Synth_TimeSeries_Lab"
            }
        ]
    }
];
